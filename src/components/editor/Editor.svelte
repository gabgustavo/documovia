<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import { Editor } from '@tiptap/core'
  import { Color } from '@tiptap/extension-color'
  import { Highlight } from '@tiptap/extension-highlight'
  import { Image } from '@tiptap/extension-image'
  import { Link } from '@tiptap/extension-link'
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
  import ToolbarIcon from './ToolbarIcon.svelte'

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
        Link.configure({ openOnClick: false }),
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

  function applyBlock(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    const value = select.value
    if (!editor) return
    if (value === 'paragraph') editor.chain().focus().setParagraph().run()
    else editor.chain().focus().toggleHeading({ level: Number(value) }).run()
  }

  function setLink() {
    if (!editor) return
    const url = window.prompt('URL del enlace', 'https://')
    if (url === null) return
    if (url.trim() === '') {
      editor.chain().focus().unsetLink().run()
      return
    }
    editor.chain().focus().setLink({ href: url.trim() }).run()
  }

  function setTextColor(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    editor?.chain().focus().setColor(input.value).run()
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
    <div class="group">
      <button type="button" class="tool" aria-label="Deshacer" title="Deshacer" disabled={!editor} onclick={() => editor?.chain().focus().undo().run()}>
        <ToolbarIcon name="undo" />
      </button>
      <button type="button" class="tool" aria-label="Rehacer" title="Rehacer" disabled={!editor} onclick={() => editor?.chain().focus().redo().run()}>
        <ToolbarIcon name="redo" />
      </button>
    </div>

    <div class="group">
      <select class="block" aria-label="Estilo de párrafo" disabled={!editor} onchange={applyBlock}>
        <option value="paragraph">Párrafo</option>
        <option value="1">Título 1</option>
        <option value="2">Título 2</option>
        <option value="3">Título 3</option>
        <option value="4">Título 4</option>
        <option value="5">Título 5</option>
        <option value="6">Título 6</option>
      </select>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Negrita" title="Negrita" disabled={!editor} onclick={() => editor?.chain().focus().toggleBold().run()}>
        <span class="glyph bold">B</span>
      </button>
      <button type="button" class="tool" aria-label="Cursiva" title="Cursiva" disabled={!editor} onclick={() => editor?.chain().focus().toggleItalic().run()}>
        <span class="glyph italic">I</span>
      </button>
      <button type="button" class="tool" aria-label="Subrayado" title="Subrayado" disabled={!editor} onclick={() => editor?.chain().focus().toggleUnderline().run()}>
        <span class="glyph underline">U</span>
      </button>
      <button type="button" class="tool" aria-label="Tachado" title="Tachado" disabled={!editor} onclick={() => editor?.chain().focus().toggleStrike().run()}>
        <span class="glyph strike">S</span>
      </button>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Lista" title="Lista" disabled={!editor} onclick={() => editor?.chain().focus().toggleBulletList().run()}>
        <ToolbarIcon name="bulletList" />
      </button>
      <button type="button" class="tool" aria-label="Lista numerada" title="Lista numerada" disabled={!editor} onclick={() => editor?.chain().focus().toggleOrderedList().run()}>
        <ToolbarIcon name="orderedList" />
      </button>
      <button type="button" class="tool" aria-label="Cita" title="Cita" disabled={!editor} onclick={() => editor?.chain().focus().toggleBlockquote().run()}>
        <span class="glyph">❝</span>
      </button>
      <button type="button" class="tool" aria-label="Código" title="Código" disabled={!editor} onclick={() => editor?.chain().focus().toggleCodeBlock().run()}>
        <ToolbarIcon name="code" />
      </button>
      <button type="button" class="tool" aria-label="Separador" title="Separador" disabled={!editor} onclick={() => editor?.chain().focus().setHorizontalRule().run()}>
        <ToolbarIcon name="hr" />
      </button>
      <button type="button" class="tool" aria-label="Tabla" title="Tabla" disabled={!editor} onclick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <span class="glyph">⊞</span>
      </button>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Alinear izquierda" title="Alinear izquierda" disabled={!editor} onclick={() => editor?.chain().focus().setTextAlign('left').run()}>
        <ToolbarIcon name="alignLeft" />
      </button>
      <button type="button" class="tool" aria-label="Centrar" title="Centrar" disabled={!editor} onclick={() => editor?.chain().focus().setTextAlign('center').run()}>
        <ToolbarIcon name="alignCenter" />
      </button>
      <button type="button" class="tool" aria-label="Alinear derecha" title="Alinear derecha" disabled={!editor} onclick={() => editor?.chain().focus().setTextAlign('right').run()}>
        <ToolbarIcon name="alignRight" />
      </button>
      <button type="button" class="tool" aria-label="Justificar" title="Justificar" disabled={!editor} onclick={() => editor?.chain().focus().setTextAlign('justify').run()}>
        <ToolbarIcon name="alignJustify" />
      </button>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Enlace" title="Enlace" disabled={!editor} onclick={setLink}>
        <ToolbarIcon name="link" />
      </button>
      <label class="tool color" title="Color de texto">
        <span class="glyph color-label">A<span class="bar"></span></span>
        <input type="color" value="#0f172a" onchange={setTextColor} aria-label="Color de texto" />
      </label>
      <button type="button" class="tool" aria-label="Insertar imagen" title="Insertar imagen" disabled={!editor} onclick={() => fileInput?.click()}>
        <ToolbarIcon name="image" />
      </button>
      <input bind:this={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onchange={handleImageFile} />
      <button type="button" class="tool" aria-label="Insertar firma manuscrita" title="Insertar firma manuscrita" disabled={!editor} onclick={() => (showSignature = true)}>
        <ToolbarIcon name="signature" />
      </button>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Limpiar formato" title="Limpiar formato" disabled={!editor} onclick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}>
        <span class="glyph clear">Aa</span>
      </button>
    </div>
  </div>

  <div class="content" bind:this={element} aria-label="Contenido del documento"></div>

  <div class="footer">
    <p class="status" role="status" aria-live="polite">{statusLabel()}</p>
    <button type="button" class="save" disabled={!editor || status === 'saving'} onclick={() => save()}>Guardar ahora</button>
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
    gap: var(--space-4);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  .group {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    padding-inline: var(--space-1);
  }

  .group + .group {
    border-left: 1px solid var(--color-border);
    padding-left: var(--space-2);
  }

  .tool {
    display: inline-grid;
    place-items: center;
    min-width: 1.75rem;
    height: 1.75rem;
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text);
  }

  .tool:hover:not(:disabled) {
    background: var(--color-surface-muted);
  }

  .tool:disabled {
    opacity: 0.4;
  }

  .glyph {
    font-size: 0.8125rem;
    line-height: 1;
    font-weight: 600;
  }

  .glyph.bold {
    font-weight: 800;
  }

  .glyph.italic {
    font-style: italic;
  }

  .glyph.underline {
    text-decoration: underline;
  }

  .glyph.strike {
    text-decoration: line-through;
  }

  .glyph.clear {
    position: relative;
  }

  .glyph.clear::after {
    content: '';
    position: absolute;
    left: -1px;
    right: -1px;
    top: 50%;
    border-top: 1.5px solid currentColor;
  }

  .block {
    height: 1.75rem;
    max-width: 7rem;
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 600;
  }

  .block:hover:not(:disabled) {
    border-color: var(--color-border);
  }

  .color {
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }

  .color-label {
    display: inline-grid;
    place-items: end center;
    font-weight: 800;
    line-height: 1;
  }

  .color-label .bar {
    width: 1rem;
    height: 3px;
    margin-top: 1px;
    border-radius: 1px;
    background: var(--color-accent);
  }

  .color input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }

  .content {
    min-height: 32rem;
    padding: var(--space-8);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-sheet);
    font-family: var(--font-serif);
    font-size: 1.0625rem;
    line-height: 1.8;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .status {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }

  .save {
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    font-weight: 600;
  }

  .save:disabled {
    opacity: 0.5;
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
