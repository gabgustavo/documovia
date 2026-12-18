<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import { Editor } from '@tiptap/core'
  import { Color } from '@tiptap/extension-color'
  import { Highlight } from '@tiptap/extension-highlight'
  import { Image } from '@tiptap/extension-image'
  import { Table } from '@tiptap/extension-table'
  import { TableCell } from '@tiptap/extension-table-cell'
  import { TableHeader } from '@tiptap/extension-table-header'
  import { TableRow } from '@tiptap/extension-table-row'
  import { TextAlign } from '@tiptap/extension-text-align'
  import { TextStyle } from '@tiptap/extension-text-style'
  import StarterKit from '@tiptap/starter-kit'
  import { actions } from 'astro:actions'
  import {
    CURRENT_FORMAT_VERSION,
    CURRENT_SCHEMA_VERSION,
    serializeCanonicalDocument,
    type CanonicalNode,
  } from '../../lib/document/canonical'

  interface Props {
    publicId: string
    content: CanonicalNode[]
  }

  let { publicId, content }: Props = $props()

  const SAVE_DELAY_MS = 1_000

  let status: 'saved' | 'pending' | 'saving' | 'error' = $state('saved')
  let editor: Editor | undefined
  let element: HTMLDivElement | undefined
  let fileInput: HTMLInputElement | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const toolbar: { id: string; label: string; run: (editor: Editor) => void }[] = [
    { id: 'bold', label: 'Negrita', run: (e) => e.chain().focus().toggleBold().run() },
    { id: 'italic', label: 'Cursiva', run: (e) => e.chain().focus().toggleItalic().run() },
    { id: 'underline', label: 'Subrayado', run: (e) => e.chain().focus().toggleUnderline().run() },
    { id: 'strike', label: 'Tachado', run: (e) => e.chain().focus().toggleStrike().run() },
    { id: 'h1', label: 'Título 1', run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run() },
    { id: 'h2', label: 'Título 2', run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
    { id: 'h3', label: 'Título 3', run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() },
    { id: 'bulletList', label: 'Lista', run: (e) => e.chain().focus().toggleBulletList().run() },
    { id: 'orderedList', label: 'Lista numerada', run: (e) => e.chain().focus().toggleOrderedList().run() },
    { id: 'blockquote', label: 'Cita', run: (e) => e.chain().focus().toggleBlockquote().run() },
    { id: 'codeBlock', label: 'Código', run: (e) => e.chain().focus().toggleCodeBlock().run() },
    { id: 'horizontalRule', label: 'Separador', run: (e) => e.chain().focus().setHorizontalRule().run() },
    { id: 'table', label: 'Tabla', run: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    { id: 'undo', label: 'Deshacer', run: (e) => e.chain().focus().undo().run() },
    { id: 'redo', label: 'Rehacer', run: (e) => e.chain().focus().redo().run() },
    { id: 'clear', label: 'Limpiar formato', run: (e) => e.chain().focus().unsetAllMarks().clearNodes().run() },
  ]

  onMount(() => {
    if (!element) return
    editor = new Editor({
      element,
      extensions: [
        StarterKit,
        TextStyle,
        Color,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Image.configure({ allowBase64: true }),
        Table.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
      ],
      content: { type: 'doc', content },
      onUpdate: () => scheduleSave(),
    })
  })

  function scheduleSave() {
    status = 'pending'
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => void save(), SAVE_DELAY_MS)
  }

  async function save() {
    const current = editor
    if (!current) return
    status = 'saving'
    const payload = serializeCanonicalDocument({
      kind: 'documovia-document',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      formatVersion: CURRENT_FORMAT_VERSION,
      content: current.getJSON().content as CanonicalNode[],
    })
    const { error } = await actions.documents.save({ publicId, content: payload })
    status = error ? 'error' : 'saved'
  }

  function statusLabel(): string {
    if (status === 'saving') return 'Guardando…'
    if (status === 'pending') return 'Cambios sin guardar'
    if (status === 'error') return 'Error al guardar'
    return 'Guardado'
  }

  async function handleImageFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    const data = new FormData()
    data.set('publicId', publicId)
    data.set('file', file)
    const result = await actions.documents.uploadImage(data)
    if (result.error || !result.data) {
      status = 'error'
      return
    }
    editor?.chain().focus().setImage({ src: result.data.url, alt: file.name }).run()
    scheduleSave()
  }

  onDestroy(() => {
    if (saveTimer) clearTimeout(saveTimer)
    editor?.destroy()
  })
</script>

<div class="editor" data-status={status}>
  <div class="toolbar" role="toolbar" aria-label="Formato">
    {#each toolbar as item (item.id)}
      <button
        type="button"
        aria-label={item.label}
        title={item.label}
        disabled={!editor}
        onclick={() => editor && item.run(editor)}
      >{item.id}</button>
    {/each}
    <button
      type="button"
      aria-label="Insertar imagen"
      title="Insertar imagen"
      onclick={() => fileInput?.click()}
    >image</button>
    <input
      bind:this={fileInput}
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      hidden
      onchange={handleImageFile}
    />
  </div>

  <div class="content" bind:this={element} aria-label="Contenido del documento"></div>

  <p class="status" role="status" aria-live="polite">{statusLabel()}</p>
</div>

<style>
  .editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  .toolbar button {
    min-width: 2rem;
    padding: var(--space-1) var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
  }

  .toolbar button:hover {
    border-color: var(--color-border);
  }

  .content {
    min-height: 24rem;
    padding: var(--space-6);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-family: var(--font-reading);
    font-size: 1.0625rem;
    line-height: 1.7;
  }

  .status {
    margin: 0;
    font-size: 0.875rem;
    color: var(--color-text-muted);
  }

  .editor[data-status='error'] .status {
    color: var(--color-danger);
  }
</style>
