<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import { Editor } from '@tiptap/core'
  import { Color } from '@tiptap/extension-color'
  import { Highlight } from '@tiptap/extension-highlight'
  import { ResizableImage } from '../../lib/editor/image'
  import { Link } from '@tiptap/extension-link'
  import { Table } from '@tiptap/extension-table'
  import { TableCell } from '@tiptap/extension-table-cell'
  import { TableHeader } from '@tiptap/extension-table-header'
  import { TableRow } from '@tiptap/extension-table-row'
  import { TextAlign } from '@tiptap/extension-text-align'
  import {
    FontFamily,
    FontSize,
    TextStyle,
  } from '@tiptap/extension-text-style'
  import { LineHeight } from '../../lib/editor/line-height'
  import StarterKit from '@tiptap/starter-kit'
  import { actions } from 'astro:actions'
  import {
    CURRENT_FORMAT_VERSION,
    CURRENT_SCHEMA_VERSION,
    serializeCanonicalDocument,
    type CanonicalNode,
  } from '../../lib/document/canonical'
  import { Shape, type ShapeVariant } from '../../lib/editor/shape'
  import { downloadHtmlFile, downloadPdfFile } from '../../lib/download'
  import EmojiPicker from './EmojiPicker.svelte'
  import ShapePicker from './ShapePicker.svelte'
  import SignaturePad from './SignaturePad.svelte'
  import TablePicker from './TablePicker.svelte'
  import ToolbarIcon from './ToolbarIcon.svelte'

  interface Props {
    publicId: string
    content: CanonicalNode[]
    title: string
  }

  let { publicId, content, title: initialTitle }: Props = $props()

  const SAVE_DELAY_MS = 1_000
  const TITLE_DELAY_MS = 800

  let status: 'saved' | 'pending' | 'saving' | 'error' = $state('saved')
  let showSignature = $state(false)
  let tablePickerOpen = $state(false)
  let linkOpen = $state(false)
  let linkValue = $state('')
  let emojiOpen = $state(false)
  let shapeOpen = $state(false)
  let activeTable = $state(false)
  let blockType = $state('paragraph')
  let fontSize = $state('')
  let title = $state(initialTitle)
  let editor: Editor | undefined = $state(undefined)
  let element: HTMLDivElement | undefined
  let titleEl: HTMLInputElement | undefined
  let fileInput: HTMLInputElement | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let titleTimer: ReturnType<typeof setTimeout> | undefined
  let toastMessage = $state('')
  let toastVisible = $state(false)
  let toastTimer: ReturnType<typeof setTimeout> | undefined

  interface FontOption {
    name: string
    value: string
  }

  const fontGroups: { label: string; fonts: FontOption[] }[] = [
    {
      label: 'Serif',
      fonts: [
        { name: 'Georgia', value: "Georgia, 'Times New Roman', serif" },
        { name: 'Times New Roman', value: "'Times New Roman', Times, serif" },
        { name: 'Garamond', value: "Garamond, 'Book Antiqua', serif" },
        { name: 'Palatino', value: "'Palatino Linotype', Palatino, serif" },
        { name: 'Cambria', value: 'Cambria, Cochin, Georgia, serif' },
      ],
    },
    {
      label: 'Sans-serif',
      fonts: [
        { name: 'Arial', value: 'Arial, Helvetica, sans-serif' },
        { name: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
        { name: 'Segoe UI', value: "'Segoe UI', Tahoma, sans-serif" },
        { name: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
        { name: 'Tahoma', value: 'Tahoma, Verdana, sans-serif' },
        { name: 'Trebuchet MS', value: "'Trebuchet MS', 'Segoe UI', sans-serif" },
        { name: 'Calibri', value: "Calibri, 'Segoe UI', sans-serif" },
        { name: 'Century Gothic', value: "'Century Gothic', 'Segoe UI', sans-serif" },
        { name: 'Impact', value: 'Impact, Haettenschweiler, sans-serif' },
      ],
    },
    {
      label: 'Monoespaciada',
      fonts: [
        { name: 'Courier New', value: "'Courier New', Courier, monospace" },
        { name: 'Lucida Console', value: "'Lucida Console', Monaco, monospace" },
        { name: 'Consolas', value: 'Consolas, Menlo, monospace' },
        { name: 'Monaco', value: "Monaco, 'Lucida Console', monospace" },
      ],
    },
    {
      label: 'Escritura / Decorativa',
      fonts: [
        { name: 'Comic Sans MS', value: "'Comic Sans MS', 'Comic Sans', cursive" },
        { name: 'Brush Script MT', value: "'Brush Script MT', 'Brush Script Std', cursive" },
        { name: 'Lucida Handwriting', value: "'Lucida Handwriting', cursive" },
        { name: 'Papyrus', value: 'Papyrus, fantasy' },
      ],
    },
  ]

  const lineHeights = [
    { label: '0.3', value: '0.3' },
    { label: '0.5', value: '0.5' },
    { label: '0.75', value: '0.75' },
    { label: '1.0', value: '1' },
    { label: '1.15', value: '1.15' },
    { label: '1.3', value: '1.3' },
    { label: '1.5', value: '1.5' },
    { label: '1.8', value: '1.8' },
    { label: '2.0', value: '2' },
  ]

  const fontSizes = [
    { label: '0.75', value: '0.75rem' },
    { label: '0.875', value: '0.875rem' },
    { label: '1', value: '1rem' },
    { label: '1.125', value: '1.125rem' },
    { label: '1.25', value: '1.25rem' },
    { label: '1.5', value: '1.5rem' },
    { label: '1.75', value: '1.75rem' },
    { label: '2', value: '2rem' },
    { label: '2.5', value: '2.5rem' },
    { label: '3', value: '3rem' },
  ]

  const DEFAULT_FONT_SIZE_REM = 1.0625

  onMount(() => {
    if (!element) return
    editor = new Editor({
      element,
      extensions: [
        StarterKit,
        TextStyle,
        FontFamily,
        FontSize,
        LineHeight,
        Color,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        ResizableImage.configure({
          allowBase64: true,
          resize: {
            enabled: true,
            directions: [
              'top',
              'right',
              'bottom',
              'left',
              'top-right',
              'top-left',
              'bottom-right',
              'bottom-left',
            ],
            minWidth: 40,
            minHeight: 40,
            alwaysPreserveAspectRatio: true,
          },
        }),
        Link.configure({ openOnClick: false }),
        Table.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
        Shape,
      ],
      content: { type: 'doc', content },
      onUpdate: () => {
        scheduleSave()
        syncTableState()
      },
      onSelectionUpdate: () => {
        syncTableState()
        syncBlockType()
        syncFontSize()
      },
    })
    syncBlockType()
    syncFontSize()
  })

  function syncTableState() {
    activeTable = editor?.isActive('table') ?? false
  }

  function syncBlockType() {
    if (!editor) return
    for (let level = 1; level <= 6; level += 1) {
      if (editor.isActive('heading', { level })) {
        blockType = String(level)
        return
      }
    }
    blockType = 'paragraph'
  }

  function syncFontSize() {
    const current = editor?.getAttributes('textStyle').fontSize as
      | string
      | undefined
    fontSize = typeof current === 'string' && current ? current : ''
  }

  function currentFontSizeRem(): number {
    const current = editor?.getAttributes('textStyle').fontSize as
      | string
      | undefined
    const parsed =
      typeof current === 'string' ? Number.parseFloat(current) : Number.NaN
    return Number.isFinite(parsed) && parsed > 0
      ? parsed
      : DEFAULT_FONT_SIZE_REM
  }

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
    const { data, error } = await actions.documents.save({ publicId, content: payload })
    status = error ? 'error' : 'saved'
    if (error) showToast('No se pudo guardar el documento.')
    // Reflect an auto-derived title unless the user is typing in the field.
    if (data?.title && data.title !== title && document.activeElement !== titleEl) {
      title = data.title
    }
  }

  function onTitleInput() {
    if (titleTimer) clearTimeout(titleTimer)
    titleTimer = setTimeout(() => void saveTitle(), TITLE_DELAY_MS)
  }

  async function saveTitle() {
    const trimmed = title.trim()
    const { error } = await actions.documents.rename({ publicId, title: trimmed })
    if (error) {
      status = 'error'
      showToast('No se pudo guardar el nombre.')
    }
  }

  async function downloadHtml() {
    const { data, error } = await actions.documents.exportHtml({ publicId })
    if (error || !data) {
      status = 'error'
      showToast('No se pudo exportar el HTML.')
      return
    }
    downloadHtmlFile(data.filename, data.html)
  }

  async function downloadPdf() {
    const { data, error } = await actions.documents.exportPdf({ publicId, format: 'A4' })
    if (error || !data) {
      status = 'error'
      showToast('No se pudo exportar el PDF.')
      return
    }
    downloadPdfFile(data.filename, data.base64)
  }

  function statusLabel(): string {
    if (status === 'saving') return 'Guardando…'
    if (status === 'pending') return 'Cambios sin guardar'
    if (status === 'error') return 'Error al guardar'
    return 'Guardado'
  }

  function showToast(message: string) {
    toastMessage = message
    toastVisible = true
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toastVisible = false
    }, 4000)
  }

  function applyBlock(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    const value = select.value
    if (!editor) return
    if (value === 'paragraph') editor.chain().focus().setParagraph().run()
    else editor.chain().focus().toggleHeading({ level: Number(value) }).run()
    syncBlockType()
  }

  function applyFontFamily(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    if (!editor) return
    if (select.value) editor.chain().focus().setFontFamily(select.value).run()
    else editor.chain().focus().unsetFontFamily().run()
  }

  function applyLineHeight(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    if (!editor) return
    if (select.value) editor.chain().focus().setLineHeight(select.value).run()
    else editor.chain().focus().unsetLineHeight().run()
  }

  function applyFontSize(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    if (!editor) return
    if (select.value) editor.chain().focus().setFontSize(select.value).run()
    else editor.chain().focus().unsetFontSize().run()
    syncFontSize()
  }

  function decreaseFontSize() {
    if (!editor) return
    const current = currentFontSizeRem()
    const smaller = fontSizes
      .map((size) => Number.parseFloat(size.value))
      .filter((value) => value < current)
      .sort((a, b) => b - a)[0]
    if (smaller !== undefined) {
      editor.chain().focus().setFontSize(`${smaller}rem`).run()
      syncFontSize()
    }
  }

  function increaseFontSize() {
    if (!editor) return
    const current = currentFontSizeRem()
    const larger = fontSizes
      .map((size) => Number.parseFloat(size.value))
      .filter((value) => value > current)
      .sort((a, b) => a - b)[0]
    if (larger !== undefined) {
      editor.chain().focus().setFontSize(`${larger}rem`).run()
      syncFontSize()
    }
  }

  function openLinkEditor() {
    const url = editor?.getAttributes('link').href as string | undefined
    linkValue = typeof url === 'string' ? url : ''
    linkOpen = true
  }

  function applyLink() {
    const url = linkValue.trim()
    if (url) editor?.chain().focus().setLink({ href: url }).run()
    else editor?.chain().focus().unsetLink().run()
    linkOpen = false
    linkValue = ''
  }

  function removeLink() {
    editor?.chain().focus().unsetLink().run()
    linkOpen = false
    linkValue = ''
  }

  function setTextColor(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    editor?.chain().focus().setColor(input.value).run()
  }

  function setAlign(align: 'left' | 'center' | 'right' | 'justify') {
    if (!editor) return
    if (editor.isActive('image')) {
      if (align === 'justify') return
      editor.chain().focus().setImageAlign(align).run()
    } else {
      editor.chain().focus().setTextAlign(align).run()
    }
  }

  function insertTableAt(rows: number, cols: number) {
    tablePickerOpen = false
    editor?.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
    scheduleSave()
  }

  function addRowAbove() {
    editor?.chain().focus().addRowBefore().run()
  }

  function addRowBelow() {
    editor?.chain().focus().addRowAfter().run()
  }

  function removeRow() {
    editor?.chain().focus().deleteRow().run()
  }

  function addColumnLeft() {
    editor?.chain().focus().addColumnBefore().run()
  }

  function addColumnRight() {
    editor?.chain().focus().addColumnAfter().run()
  }

  function removeColumn() {
    editor?.chain().focus().deleteColumn().run()
  }

  function mergeCells() {
    editor?.chain().focus().mergeCells().run()
  }

  function splitCell() {
    editor?.chain().focus().splitCell().run()
  }

  function toggleHeaderRow() {
    editor?.chain().focus().toggleHeaderRow().run()
  }

  function removeTable() {
    editor?.chain().focus().deleteTable().run()
    scheduleSave()
  }

  function insertEmoji(emoji: string) {
    editor?.chain().focus().insertContent(emoji).run()
    emojiOpen = false
  }

  function insertShape(attrs: { variant: ShapeVariant; background: string; size: 'small' | 'medium' | 'large' }) {
    editor?.chain().focus().insertShape(attrs).run()
    shapeOpen = false
    scheduleSave()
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
      showToast('No se pudo subir la imagen.')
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
    if (titleTimer) clearTimeout(titleTimer)
    if (toastTimer) clearTimeout(toastTimer)
    editor?.destroy()
  })
</script>

<div class="editor" data-status={status}>
  <input
    class="title-input"
    bind:value={title}
    bind:this={titleEl}
    oninput={onTitleInput}
    placeholder="Documento sin título"
    aria-label="Nombre del documento"
    maxlength="200"
  />

  <div class="toolbar-stack">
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
      <select class="block" aria-label="Estilo de párrafo" disabled={!editor} bind:value={blockType} onchange={applyBlock}>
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
      <select class="font" aria-label="Familia tipográfica" title="Familia tipográfica" disabled={!editor} onchange={applyFontFamily}>
        <option value="">Predeterminada</option>
        {#each fontGroups as group (group.label)}
          <optgroup label={group.label}>
            {#each group.fonts as font (font.name)}
              <option value={font.value} style={`font-family:${font.value}`}>{font.name}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
      <button type="button" class="tool" aria-label="Reducir tamaño de texto" title="Reducir tamaño" disabled={!editor} onclick={decreaseFontSize}>
        <span class="glyph">−</span>
      </button>
      <select class="fs" aria-label="Tamaño de texto" title="Tamaño de texto" disabled={!editor} bind:value={fontSize} onchange={applyFontSize}>
        <option value="">Pred.</option>
        {#each fontSizes as size (size.value)}
          <option value={size.value}>{size.label}</option>
        {/each}
      </select>
      <button type="button" class="tool" aria-label="Aumentar tamaño de texto" title="Aumentar tamaño" disabled={!editor} onclick={increaseFontSize}>
        <span class="glyph">+</span>
      </button>
      <select class="lh" aria-label="Interlineado" title="Interlineado" disabled={!editor} onchange={applyLineHeight}>
        <option value="">Pred.</option>
        {#each lineHeights as item (item.value)}
          <option value={item.value}>{item.label}</option>
        {/each}
      </select>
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
      <div class="table-wrap">
        <button type="button" class="tool" aria-label="Tabla" title="Tabla" disabled={!editor} onclick={() => (tablePickerOpen = !tablePickerOpen)}>
          <span class="glyph">⊞</span>
        </button>
        {#if tablePickerOpen}
          <div class="table-picker-pop">
            <TablePicker onselect={insertTableAt} />
          </div>
        {/if}
      </div>
    </div>

    <div class="group">
      <button type="button" class="tool" aria-label="Alinear izquierda" title="Alinear izquierda" disabled={!editor} onclick={() => setAlign('left')}>
        <ToolbarIcon name="alignLeft" />
      </button>
      <button type="button" class="tool" aria-label="Centrar" title="Centrar" disabled={!editor} onclick={() => setAlign('center')}>
        <ToolbarIcon name="alignCenter" />
      </button>
      <button type="button" class="tool" aria-label="Alinear derecha" title="Alinear derecha" disabled={!editor} onclick={() => setAlign('right')}>
        <ToolbarIcon name="alignRight" />
      </button>
      <button type="button" class="tool" aria-label="Justificar" title="Justificar" disabled={!editor} onclick={() => setAlign('justify')}>
        <ToolbarIcon name="alignJustify" />
      </button>
    </div>

    <div class="group">
      <div class="link-wrap">
        <button type="button" class="tool" aria-label="Enlace" title="Enlace" disabled={!editor} onclick={openLinkEditor}>
          <ToolbarIcon name="link" />
        </button>
        {#if linkOpen}
          <div class="link-pop">
            <input class="input" bind:value={linkValue} placeholder="https://ejemplo.com" aria-label="URL del enlace" />
            <button class="btn btn-primary" type="button" onclick={applyLink}>Aplicar</button>
            <button class="btn btn-ghost" type="button" onclick={removeLink}>Quitar</button>
          </div>
        {/if}
      </div>
      <div class="emoji-wrap">
        <button type="button" class="tool" aria-label="Insertar emoji" title="Insertar emoji" disabled={!editor} onclick={() => (emojiOpen = !emojiOpen)}>
          <span class="glyph">😀</span>
        </button>
        {#if emojiOpen}
          <div class="emoji-pop">
            <EmojiPicker oninsert={insertEmoji} />
          </div>
        {/if}
      </div>
      <div class="shape-wrap">
        <button type="button" class="tool" aria-label="Insertar forma" title="Insertar forma" disabled={!editor} onclick={() => (shapeOpen = !shapeOpen)}>
          <span class="glyph glyph-shape"></span>
        </button>
        {#if shapeOpen}
          <div class="shape-pop">
            <ShapePicker onselect={insertShape} />
          </div>
        {/if}
      </div>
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

    {#if activeTable}
      <div class="table-toolbar" role="toolbar" aria-label="Editar tabla">
        <button class="table-btn" type="button" onclick={addRowAbove}>Fila arriba</button>
        <button class="table-btn" type="button" onclick={addRowBelow}>Fila abajo</button>
        <button class="table-btn" type="button" onclick={removeRow}>Eliminar fila</button>
        <span class="table-sep"></span>
        <button class="table-btn" type="button" onclick={addColumnLeft}>Columna izq.</button>
        <button class="table-btn" type="button" onclick={addColumnRight}>Columna der.</button>
        <button class="table-btn" type="button" onclick={removeColumn}>Eliminar columna</button>
        <span class="table-sep"></span>
        <button class="table-btn" type="button" onclick={mergeCells}>Combinar</button>
        <button class="table-btn" type="button" onclick={splitCell}>Dividir</button>
        <button class="table-btn" type="button" onclick={toggleHeaderRow}>Encabezado</button>
        <span class="table-sep"></span>
        <button class="table-btn danger" type="button" onclick={removeTable}>Eliminar tabla</button>
      </div>
    {/if}
  </div>

  <div class="content" bind:this={element} aria-label="Contenido del documento"></div>

  <div class="footer">
    <p class="status" role="status" aria-live="polite">{statusLabel()}</p>
    <div class="footer-actions">
      <button type="button" class="save" disabled={!editor} onclick={() => downloadHtml()}>Exportar HTML</button>
      <button type="button" class="save" disabled={!editor} onclick={() => downloadPdf()}>Exportar PDF</button>
      <button type="button" class="save" disabled={!editor || status === 'saving'} onclick={() => save()}>Guardar ahora</button>
    </div>
  </div>
</div>

{#if showSignature}
  <div class="overlay" role="presentation" onclick={() => (showSignature = false)}>
    <div class="dialog" role="presentation" onclick={(event) => event.stopPropagation()}>
      <SignaturePad onconfirm={handleSignature} oncancel={() => (showSignature = false)} />
    </div>
  </div>
{/if}

{#if toastVisible}
  <div class="toast toast-error show" role="alert">{toastMessage}</div>
{/if}

<style>
  .editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .title-input {
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 1.75rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    color: var(--color-ink);
  }

  .title-input::placeholder {
    color: var(--color-text-subtle);
  }

  .title-input:focus {
    outline: none;
    box-shadow: none;
  }

  .toolbar-stack {
    position: sticky;
    top: var(--space-2);
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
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
    box-shadow: var(--shadow-md);
  }

  .table-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-sm);
  }

  .table-btn {
    padding: 0.25rem 0.5rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .table-btn:hover {
    background: var(--color-surface-muted);
  }

  .table-btn.danger {
    color: var(--color-danger);
  }

  .table-sep {
    width: 1px;
    height: 1rem;
    background: var(--color-border);
    margin-inline: var(--space-1);
  }

  .table-wrap,
  .link-wrap,
  .emoji-wrap,
  .shape-wrap {
    position: relative;
    display: flex;
  }

  .table-picker-pop,
  .link-pop,
  .emoji-pop,
  .shape-pop {
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 40;
    margin-top: var(--space-1);
  }

  .glyph-shape {
    display: inline-block;
    width: 0.85rem;
    height: 0.7rem;
    border: 1.5px solid currentColor;
    border-radius: 3px 8px 5px 6px;
  }

  .link-pop {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    padding: var(--space-2);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
  }

  .link-pop .input {
    width: 14rem;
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

  .font {
    height: 1.75rem;
    max-width: 10rem;
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .font:hover:not(:disabled) {
    border-color: var(--color-border);
  }

  .lh {
    height: 1.75rem;
    max-width: 3.75rem;
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .lh:hover:not(:disabled) {
    border-color: var(--color-border);
  }

  .fs {
    height: 1.75rem;
    max-width: 4.25rem;
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .fs:hover:not(:disabled) {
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

  .content :global(table) {
    border-collapse: collapse;
    table-layout: fixed;
    width: 100%;
    margin-block: 1rem;
  }

  .content :global(th),
  .content :global(td) {
    border: 1px solid var(--color-border-strong);
    padding: 0.5rem 0.75rem;
    min-width: 2.5rem;
    vertical-align: top;
    position: relative;
  }

  .content :global(th) {
    background: var(--color-surface-muted);
    font-weight: 700;
  }

  .content :global(.selectedCell) {
    background: var(--color-primary-soft);
    outline: 2px solid var(--color-primary);
    outline-offset: -2px;
  }

  .content :global(.column-resize-handle) {
    position: absolute;
    top: 0;
    bottom: 0;
    right: -2px;
    width: 4px;
    background: var(--color-primary);
    opacity: 0;
    transition: opacity 120ms ease;
  }

  .content :global(.column-resize-handle:hover),
  .content :global(.resize-cursor) {
    opacity: 1;
  }

  .content :global(img) {
    display: block;
    max-width: 100%;
    height: auto;
  }

  .content :global([data-resize-container]) {
    max-width: 100%;
  }

  .content :global([data-resize-container]:has(img[data-align='center'])) {
    justify-content: center;
  }

  .content :global([data-resize-container]:has(img[data-align='right'])) {
    justify-content: flex-end;
  }

  .content :global([data-resize-handle]) {
    position: absolute;
    z-index: 30;
    background: var(--color-primary);
    border-radius: 1px;
    opacity: 0;
    transition: opacity 120ms ease;
  }

  .content :global(.ProseMirror-selectednode [data-resize-handle]),
  .content :global([data-resize-wrapper]:hover [data-resize-handle]) {
    opacity: 0.9;
  }

  .content :global([data-resize-handle='top-left']),
  .content :global([data-resize-handle='top-right']),
  .content :global([data-resize-handle='bottom-left']),
  .content :global([data-resize-handle='bottom-right']) {
    width: 11px;
    height: 11px;
  }

  .content :global([data-resize-handle='top-left']),
  .content :global([data-resize-handle='bottom-right']) {
    cursor: nwse-resize;
  }

  .content :global([data-resize-handle='top-right']),
  .content :global([data-resize-handle='bottom-left']) {
    cursor: nesw-resize;
  }

  .content :global([data-resize-handle='left']),
  .content :global([data-resize-handle='right']) {
    width: 6px;
    cursor: ew-resize;
  }

  .content :global([data-resize-handle='top']),
  .content :global([data-resize-handle='bottom']) {
    height: 6px;
    cursor: ns-resize;
  }

  .content :global([data-shape]) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    padding: 1.5rem;
    margin-block: 1rem;
    text-align: center;
    min-width: 40%;
  }

  .content :global([data-shape][data-size='small']) {
    max-width: 45%;
  }

  .content :global([data-shape][data-size='medium']) {
    max-width: 70%;
  }

  .content :global([data-shape][data-size='large']) {
    max-width: 100%;
  }

  .content :global([data-shape][data-variant='rounded']) {
    border-radius: 1rem;
  }

  .content :global([data-shape][data-variant='square']) {
    border-radius: 0;
  }

  .content :global([data-shape][data-variant='pill']) {
    border-radius: 999px;
  }

  .content :global([data-shape][data-variant='circle']) {
    border-radius: 50%;
    aspect-ratio: 1;
  }

  .content :global([data-shape] > p:first-child) {
    margin: 0;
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

  .footer-actions {
    display: flex;
    gap: var(--space-2);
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

  .save:hover:not(:disabled) {
    background: var(--color-surface-muted);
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
