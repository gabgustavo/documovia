import { getErrorMessage, postJson } from './auth-http'

const form = document.getElementById('forgot-form') as HTMLFormElement | null
const error = document.getElementById('auth-error') as HTMLElement | null

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (error) {
    error.textContent = ''
    error.classList.remove('success')
  }
  const data = new FormData(form)

  const response = await postJson('/api/auth/request-password-reset', {
    email: String(data.get('email') ?? ''),
    redirectTo: '/reset-password',
  })

  if (response.ok) {
    if (error) {
      error.textContent =
        'Si el correo existe, recibirás un enlace para restablecer tu contraseña.'
      error.classList.add('success')
    }
    return
  }

  if (error) {
    error.textContent = await getErrorMessage(
      response,
      'No se pudo enviar el enlace.',
    )
  }
})

export {}
