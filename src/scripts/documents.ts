import { actions } from 'astro:actions'

const sortSelect = document.querySelector<HTMLSelectElement>(
  'select[data-auto-submit]',
)
sortSelect?.addEventListener('change', () => sortSelect.form?.requestSubmit())

const renameDialog = document.querySelector<HTMLDialogElement>('#rename-dialog')
const renameInput = document.querySelector<HTMLInputElement>('#rename-input')
const deleteDialog = document.querySelector<HTMLDialogElement>('#delete-dialog')
const deleteTitle = document.querySelector<HTMLElement>('#delete-title')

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

function askDelete(currentTitle: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!deleteDialog) return resolve(false)
    if (deleteTitle) deleteTitle.textContent = currentTitle
    openDialog(deleteDialog, (value) => resolve(value === 'delete'))
  })
}

for (const button of document.querySelectorAll<HTMLButtonElement>(
  'button[data-action]',
)) {
  button.addEventListener('click', async () => {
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

    if (action === 'delete') {
      const ok = await askDelete(button.dataset.title ?? '')
      if (!ok) return
      const { error } = await actions.documents.remove({ publicId: id })
      if (error) return toast(error.message ?? 'No se pudo eliminar.')
      window.location.reload()
    }
  })
}

export {}
