import { getErrorMessage, postJson } from './auth-http'

const error = document.getElementById('auth-error') as HTMLElement | null

for (const button of document.querySelectorAll<HTMLButtonElement>(
  'button[data-oauth]',
)) {
  button.addEventListener('click', async () => {
    const provider = button.dataset.oauth
    if (!provider) return
    if (error) error.textContent = ''
    button.disabled = true

    const response = await postJson('/api/auth/sign-in/social', {
      provider,
      callbackURL: '/documents',
      errorCallbackURL: '/login',
    })

    if (response.ok) {
      const data = (await response.json()) as { url?: string }
      if (data.url) {
        window.location.assign(data.url)
        return
      }
    }

    button.disabled = false
    if (error) {
      error.textContent = await getErrorMessage(
        response,
        'No se pudo iniciar sesión con el proveedor.',
      )
    }
  })
}

export {}
