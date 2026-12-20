import { getErrorMessage, postJson } from './auth-http'

const form = document.getElementById('reset-form') as HTMLFormElement | null
const error = document.getElementById('auth-error') as HTMLElement | null

const token = new URLSearchParams(window.location.search).get('token') ?? ''

if (!token && error) {
  error.textContent = 'El enlace no es válido o ha caducado.'
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (error) error.textContent = ''
  const data = new FormData(form)

  const response = await postJson('/api/auth/reset-password', {
    newPassword: String(data.get('password') ?? ''),
    token,
  })

  if (response.ok) {
    window.location.assign('/login')
    return
  }

  if (error) {
    error.textContent = await getErrorMessage(
      response,
      'No se pudo restablecer la contraseña.',
    )
  }
})

export {}
