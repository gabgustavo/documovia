import { actions } from 'astro:actions'
import { downloadHtmlFile, downloadPdfFile } from '../lib/download'

const sortSelect = document.querySelector<HTMLSelectElement>(
  'select[data-auto-submit]',
)
sortSelect?.addEventListener('change', () => sortSelect.form?.requestSubmit())

// --- Async search: debounced, no page reload, cancellable ---
const searchInput = document.querySelector<HTMLInputElement>('#search')
const results = document.querySelector<HTMLElement>('#results')
let searchTimer: ReturnType<typeof setTimeout> | undefined
let searchController: AbortController | undefined

function currentQuery(): string {
  return new URLSearchParams(window.location.search).get('q') ?? ''
}

function buildSearchUrl(query: string): string {
  const url = new URL(window.location.href)
  if (query) url.searchParams.set('q', query)
  else url.searchParams.delete('q')
  url.searchParams.delete('page')
  return url.toString()
}

async function runSearch(query: string) {
  searchController?.abort()
  const controller = new AbortController()
  searchController = controller

  const url = buildSearchUrl(query)
  history.replaceState(null, '', url)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) return
    const html = await response.text()
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const next = doc.querySelector('#results')
    if (next && results) {
      results.innerHTML = next.innerHTML
      selected.clear()
      updateBulkBar()
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return
  }
}

searchInput?.addEventListener('input', () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    const query = searchInput.value.trim()
    if (query === currentQuery()) return
    void runSearch(query)
  }, 1000)
})

const renameDialog = document.querySelector<HTMLDialogElement>('#rename-dialog')
const renameInput = document.querySelector<HTMLInputElement>('#rename-input')
const deleteDialog = document.querySelector<HTMLDialogElement>('#delete-dialog')
const deleteTitle = document.querySelector<HTMLElement>('#delete-title')
const bulkBar = document.querySelector<HTMLElement>('#bulk-bar')
const bulkCount = document.querySelector<HTMLElement>('#bulk-count')

document
  .querySelector<HTMLElement>('#import-button')
  ?.addEventListener('click', () => {
    document.querySelector<HTMLInputElement>('#import-file')?.click()
  })
document
  .querySelector<HTMLInputElement>('#import-file')
  ?.addEventListener('change', async (event) => {
    const input = event.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    const data = new FormData()
    data.set('file', file)
    const result = await actions.documents.importHtml(data)
    if (result.error || !result.data) {
      return toast(result.error?.message ?? 'No se pudo importar el documento.')
    }
    window.location.assign(`/documents/${result.data.publicId}`)
  })

const selected = new Set<string>()

function toast(message: string) {
  const el = document.createElement('div')
  el.className = 'toast'
  el.textContent = message
  document.body.appendChild(el)
  requestAnimationFrame(() => el.classList.add('show'))
  setTimeout(() => {
    el.classList.remove('show')
    setTimeout(() => el.remove(), 250)
  }, 3200)
}

function openDialog(
  dialog: HTMLDialogElement,
  onClose: (returnValue: string) => void,
) {
  const handler = () => {
    dialog.removeEventListener('close', handler)
    onClose(dialog.returnValue)
  }
  dialog.addEventListener('close', handler)
  dialog.showModal()
}

function askRename(currentTitle: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (!renameDialog || !renameInput) return resolve(null)
    renameInput.value = currentTitle
    openDialog(renameDialog, (value) => {
      resolve(value === 'confirm' ? renameInput.value : null)
    })
  })
}

function askDelete(label: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!deleteDialog) return resolve(false)
    if (deleteTitle) deleteTitle.textContent = label
    openDialog(deleteDialog, (value) => resolve(value === 'delete'))
  })
}

function allChecks(): HTMLInputElement[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>('.doc-check'))
}

function updateBulkBar() {
  if (bulkBar) bulkBar.hidden = selected.size === 0
  if (bulkCount) {
    bulkCount.textContent =
      selected.size === 1 ? '1 seleccionado' : `${selected.size} seleccionados`
  }
  const checks = allChecks()
  const all = document.querySelector<HTMLInputElement>('[data-select-all]')
  if (all) {
    all.checked = checks.length > 0 && checks.every((c) => c.checked)
    all.indeterminate = selected.size > 0 && selected.size < checks.length
  }
}

// Event delegation: the results container is replaced on search, so listeners
// for checkboxes and row actions must live on a stable ancestor.
document.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement
  if (target.matches('.doc-check')) {
    const id = target.dataset.id
    if (target.checked) selected.add(id ?? '')
    else selected.delete(id ?? '')
    updateBulkBar()
    return
  }
  if (target.matches('[data-select-all]')) {
    for (const check of allChecks()) {
      check.checked = target.checked
      if (target.checked) selected.add(check.dataset.id ?? '')
      else selected.delete(check.dataset.id ?? '')
    }
    updateBulkBar()
  }
})

document
  .querySelector('[data-clear-selection]')
  ?.addEventListener('click', () => {
    selected.clear()
    for (const check of allChecks()) check.checked = false
    const selectAll =
      document.querySelector<HTMLInputElement>('[data-select-all]')
    if (selectAll) selectAll.checked = false
    updateBulkBar()
  })

document
  .querySelector('[data-bulk-delete]')
  ?.addEventListener('click', async () => {
    if (selected.size === 0) return
    const label =
      selected.size === 1 ? '1 documento' : `${selected.size} documentos`
    const ok = await askDelete(label)
    if (!ok) return

    const { data, error } = await actions.documents.removeMany({
      publicIds: [...selected],
    })
    if (error)
      return toast(error.message ?? 'No se pudieron eliminar los documentos.')
    const count = data?.count ?? selected.size
    toast(
      `Se ${count === 1 ? 'eliminó' : 'eliminaron'} ${count} documento${count === 1 ? '' : 's'}.`,
    )
    window.location.reload()
  })

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement
  const button = target.closest<HTMLButtonElement>('button[data-action]')
  if (button) void handleAction(button)
})

async function handleAction(button: HTMLButtonElement) {
  const action = button.dataset.action
  const id = button.dataset.id ?? ''

  if (action === 'create') {
    const { data, error } = await actions.documents.create({})
    if (error) return toast(error.message ?? 'No se pudo crear el documento.')
    if (data) window.location.assign(`/documents/${data.publicId}`)
    return
  }

  if (action === 'rename') {
    const current = button.dataset.title ?? ''
    const next = await askRename(current)
    if (next === null) return
    const trimmed = next.trim()
    if (!trimmed || trimmed === current) return
    const { error } = await actions.documents.rename({
      publicId: id,
      title: trimmed,
    })
    if (error) return toast(error.message ?? 'No se pudo renombrar.')
    window.location.reload()
    return
  }

  if (action === 'duplicate') {
    const { error } = await actions.documents.duplicate({ publicId: id })
    if (error) return toast(error.message ?? 'No se pudo duplicar.')
    window.location.reload()
    return
  }

  if (action === 'export-html') {
    const { data, error } = await actions.documents.exportHtml({
      publicId: id,
    })
    if (error || !data)
      return toast(error?.message ?? 'No se pudo exportar el HTML.')
    downloadHtmlFile(data.filename, data.html)
    return
  }

  if (action === 'export-pdf') {
    const { data, error } = await actions.documents.exportPdf({
      publicId: id,
      format: 'A4',
    })
    if (error || !data)
      return toast(error?.message ?? 'No se pudo exportar el PDF.')
    downloadPdfFile(data.filename, data.base64)
    return
  }

  if (action === 'delete') {
    const ok = await askDelete(button.dataset.title ?? '')
    if (!ok) return
    const { error } = await actions.documents.remove({ publicId: id })
    if (error) return toast(error.message ?? 'No se pudo eliminar.')
    window.location.reload()
  }
}

export {}
