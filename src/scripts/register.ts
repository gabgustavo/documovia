import { getErrorMessage, postJson } from './auth-http'
import { isSecurePassword, PASSWORD_POLICY_MESSAGE } from './password-policy'

const form = document.getElementById('register-form') as HTMLFormElement | null
const error = document.getElementById('auth-error') as HTMLElement | null

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (error) error.textContent = ''
  const data = new FormData(form)
  const password = String(data.get('password') ?? '')
  const confirm = String(data.get('confirmPassword') ?? '')

  if (!isSecurePassword(password)) {
    if (error) error.textContent = PASSWORD_POLICY_MESSAGE
    return
  }

  if (password !== confirm) {
    if (error) error.textContent = 'Las contraseñas no coinciden.'
    return
  }

  const response = await postJson('/api/auth/sign-up/email', {
    name: String(data.get('name') ?? ''),
    email: String(data.get('email') ?? ''),
    password,
  })

  if (response.ok) {
    window.location.assign('/')
    return
  }

  if (error) {
    error.textContent = await getErrorMessage(
      response,
      'No se pudo crear la cuenta.',
    )
  }
})

export {}
