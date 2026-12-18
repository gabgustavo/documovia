import { actions } from 'astro:actions'

const sortSelect = document.querySelector<HTMLSelectElement>(
  'select[data-auto-submit]',
)
sortSelect?.addEventListener('change', () => sortSelect.form?.requestSubmit())

function fail(message?: string) {
  window.alert(message ?? 'No se pudo completar la operación.')
}

for (const button of document.querySelectorAll<HTMLButtonElement>(
  'button[data-action]',
)) {
  button.addEventListener('click', async () => {
    const action = button.dataset.action
    const id = button.dataset.id ?? ''

    if (action === 'create') {
      const { data, error } = await actions.documents.create({})
      if (error || !data) return fail(error?.message)
      window.location.assign(`/documents/${data.publicId}`)
      return
    }

    if (action === 'rename') {
      const next = window.prompt(
        'Nuevo nombre del documento',
        button.dataset.title,
      )
      if (next === null) return
      const trimmed = next.trim()
      if (!trimmed || trimmed === button.dataset.title) return
      const { error } = await actions.documents.rename({
        publicId: id,
        title: trimmed,
      })
      if (error) return fail(error.message)
      window.location.reload()
      return
    }

    if (action === 'duplicate') {
      const { error } = await actions.documents.duplicate({ publicId: id })
      if (error) return fail(error.message)
      window.location.reload()
      return
    }

    if (action === 'delete') {
      if (
        !window.confirm(
          '¿Eliminar este documento? Esta acción no se puede deshacer.',
        )
      )
        return
      const { error } = await actions.documents.remove({ publicId: id })
      if (error) return fail(error.message)
      window.location.reload()
    }
  })
}

export {}
