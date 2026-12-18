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
  import SignaturePad from './SignaturePad.svelte'

  interface Props {
    publicId: string
    content: CanonicalNode[]
  }

  let { publicId, content }: Props = $props()

  const SAVE_DELAY_MS = 1_000

  let status: 'saved' | 'pending' | 'saving' | 'error' = $state('saved')
  let showSignature = $state(false)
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
    { id: 'h4', label: 'Título 4', run: (e) => e.chain().focus().toggleHeading({ level: 4 }).run() },
    { id: 'h5', label: 'Título 5', run: (e) => e.chain().focus().toggleHeading({ level: 5 }).run() },
    { id: 'h6', label: 'Título 6', run: (e) => e.chain().focus().toggleHeading({ level: 6 }).run() },
    { id: 'bulletList', label: 'Lista', run: (e) => e.chain().focus().toggleBulletList().run() },
    { id: 'orderedList', label: 'Lista numerada', run: (e) => e.chain().focus().toggleOrderedList().run() },
    { id: 'blockquote', label: 'Cita', run: (e) => e.chain().focus().toggleBlockquote().run() },
    { id: 'codeBlock', label: 'Código', run: (e) => e.chain().focus().toggleCodeBlock().run() },
    { id: 'horizontalRule', label: 'Separador', run: (e) => e.chain().focus().setHorizontalRule().run() },
    { id: 'table', label: 'Tabla', run: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    { id: 'alignLeft', label: 'Alinear izquierda', run: (e) => e.chain().focus().setTextAlign('left').run() },
    { id: 'alignCenter', label: 'Centrar', run: (e) => e.chain().focus().setTextAlign('center').run() },
    { id: 'alignRight', label: 'Alinear derecha', run: (e) => e.chain().focus().setTextAlign('right').run() },
    { id: 'alignJustify', label: 'Justificar', run: (e) => e.chain().focus().setTextAlign('justify').run() },
    {
      id: 'link',
      label: 'Enlace',
      run: (e) => {
        const url = window.prompt('URL del enlace', 'https://')
        if (url === null) return
        if (url === '') {
          e.chain().focus().unsetLink().run()
          return
        }
        e.chain().focus().setLink({ href: url }).run()
      },
    },
    { id: 'undo', label: 'Deshacer', run: (e) => e.chain().focus().undo().run() },
    { id: 'redo', label: 'Rehacer', run: (e) => e.chain().focus().redo().run() },
    { id: 'clear', label: 'Limpiar formato', run: (e) => e.chain().focus().unsetAllMarks().clearNodes().run() },
  ]

  function setTextColor(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    editor?.chain().focus().setColor(input.value).run()
    scheduleSave()
  }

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
    await insertResource(file, 'image', file.name)
  }

  async function insertResource(file: File, kind: 'image' | 'signature', alt: string) {
    const data = new FormData()
    data.set('publicId', publicId)
    data.set('file', file)
    data.set('kind', kind)
    const result = await actions.documents.uploadResource(data)
    if (result.error || !result.data) {
      status = 'error'
      return
    }
    editor?.chain().focus().setImage({ src: result.data.url, alt }).run()
    scheduleSave()
  }

  async function handleSignature(file: File) {
    showSignature = false
    await insertResource(file, 'signature', 'Firma')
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
    <button
      type="button"
      aria-label="Insertar firma manuscrita"
      title="Insertar firma manuscrita"
      onclick={() => (showSignature = true)}
    >signature</button>
    <label class="color" title="Color de texto">
      <span aria-hidden="true">color</span>
      <input type="color" value="#0f172a" onchange={setTextColor} aria-label="Color de texto" />
    </label>
  </div>

  <div class="content" bind:this={element} aria-label="Contenido del documento"></div>

  <div class="footer">
    <p class="status" role="status" aria-live="polite">{statusLabel()}</p>
    <button
      type="button"
      class="save"
      disabled={!editor || status === 'saving'}
      onclick={() => save()}
    >Guardar ahora</button>
  </div>
</div>

{#if showSignature}
  <div class="overlay" role="presentation" onclick={() => (showSignature = false)}>
    <div class="dialog" role="presentation" onclick={(event) => event.stopPropagation()}>
      <SignaturePad onconfirm={handleSignature} oncancel={() => (showSignature = false)} />
    </div>
  </div>
{/if}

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

  .color {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 0.75rem;
  }

  .color input {
    width: 1.25rem;
    height: 1.25rem;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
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

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .status {
    margin: 0;
    font-size: 0.875rem;
    color: var(--color-text-muted);
  }

  .save {
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    cursor: pointer;
  }

  .save:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .editor[data-status='error'] .status {
    color: var(--color-danger);
  }

  .overlay {
    position: fixed;
    inset: 0;
    background: rgb(15 23 42 / 55%);
    display: grid;
    place-items: center;
    padding: var(--space-4);
    z-index: 50;
  }

  .dialog {
    width: min(100%, 34rem);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-background);
    box-shadow: var(--shadow-md);
  }
</style>
