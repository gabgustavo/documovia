import { getErrorMessage, postJson } from './auth-http'
import { isSecurePassword, PASSWORD_POLICY_MESSAGE } from './password-policy'

const form = document.getElementById('reset-form') as HTMLFormElement | null
const error = document.getElementById('auth-error') as HTMLElement | null

const token = new URLSearchParams(window.location.search).get('token') ?? ''

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (error) error.textContent = ''
  const data = new FormData(form)
  const newPassword = String(data.get('password') ?? '')
  const confirm = String(data.get('confirmPassword') ?? '')

  if (!isSecurePassword(newPassword)) {
    if (error) error.textContent = PASSWORD_POLICY_MESSAGE
    return
  }

  if (newPassword !== confirm) {
    if (error) error.textContent = 'Las contraseñas no coinciden.'
    return
  }

  const response = await postJson('/api/auth/reset-password', {
    newPassword,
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
