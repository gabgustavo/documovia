import { getErrorMessage, postJson } from './auth-http'

const form = document.getElementById('register-form') as HTMLFormElement | null
const error = document.getElementById('auth-error') as HTMLElement | null

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (error) error.textContent = ''
  const data = new FormData(form)

  const response = await postJson('/api/auth/sign-up/email', {
    name: String(data.get('name') ?? ''),
    email: String(data.get('email') ?? ''),
    password: String(data.get('password') ?? ''),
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
