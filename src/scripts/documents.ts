import { actions } from 'astro:actions'

type ActionKind = 'create' | 'rename' | 'duplicate' | 'delete'

const sortSelect = document.querySelector<HTMLSelectElement>(
  'select[data-auto-submit]',
)
sortSelect?.addEventListener('change', () => sortSelect.form?.requestSubmit())

const forms = document.querySelectorAll<HTMLFormElement>(
  'form[data-document-action]',
)

function reportError(
  error: { message?: string } | undefined,
  fallback: string,
): void {
  window.alert(error?.message ?? fallback)
}

for (const form of forms) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const kind = form.dataset.documentAction as ActionKind
    const data = new FormData(form)

    if (
      kind === 'delete' &&
      !window.confirm(
        '¿Eliminar este documento? Esta acción no se puede deshacer.',
      )
    ) {
      return
    }

    let error: { message?: string } | undefined

    if (kind === 'create') ({ error } = await actions.documents.create(data))
    else if (kind === 'rename')
      ({ error } = await actions.documents.rename(data))
    else if (kind === 'duplicate')
      ({ error } = await actions.documents.duplicate(data))
    else if (kind === 'delete')
      ({ error } = await actions.documents.remove(data))

    if (error) {
      reportError(error, 'No se pudo completar la operación.')
      return
    }

    window.location.assign('/documents')
  })
}

export {}
