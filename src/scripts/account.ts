import { actions } from 'astro:actions'
import { getErrorMessage, postJson } from './auth-http'
import { isSecurePassword, PASSWORD_POLICY_MESSAGE } from './password-policy'
import { applyTheme, getStoredTheme, type Theme } from './theme'

const nameForm = document.querySelector<HTMLFormElement>('#name-form')
const nameInput = document.querySelector<HTMLInputElement>('#name')
const status = document.querySelector<HTMLElement>('#profile-status')
const avatarButton = document.querySelector<HTMLElement>('#avatar-button')
const avatarFile = document.querySelector<HTMLInputElement>('#avatar-file')
const removeAvatarButton = document.querySelector<HTMLElement>(
  '#remove-avatar-button',
)
const deleteButton = document.querySelector<HTMLElement>('#delete-button')
const deleteDialog = document.querySelector<HTMLDialogElement>('#delete-dialog')
const deletePassword =
  document.querySelector<HTMLInputElement>('#delete-password')
const deleteError = document.querySelector<HTMLElement>('#delete-error')
const passwordForm = document.querySelector<HTMLFormElement>('#password-form')
const currentPassword =
  document.querySelector<HTMLInputElement>('#current-password')
const newPassword = document.querySelector<HTMLInputElement>('#new-password')
const confirmPassword =
  document.querySelector<HTMLInputElement>('#confirm-password')
const passwordStatus = document.querySelector<HTMLElement>('#password-status')
const themeSwitch = document.querySelector<HTMLButtonElement>('#theme-switch')
const themeState = document.querySelector<HTMLElement>('#theme-state')

function renderTheme(theme: Theme): void {
  themeSwitch?.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false')
  if (themeState) themeState.textContent = theme === 'dark' ? 'Oscuro' : 'Claro'
}

// The inline head script already applied the stored theme; sync the switch.
renderTheme(getStoredTheme())

themeSwitch?.addEventListener('click', () => {
  const next: Theme = getStoredTheme() === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  renderTheme(next)
})

function setStatus(message: string, isError = false) {
  if (!status) return
  status.textContent = message
  status.classList.toggle('status-error', isError)
}

nameForm?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const name = nameInput?.value.trim() ?? ''
  if (!name) {
    setStatus('El nombre no puede estar vacío.', true)
    return
  }

  const response = await postJson('/api/auth/update-user', { name })
  if (response.ok) {
    window.location.reload()
    return
  }
  setStatus(
    await getErrorMessage(response, 'No se pudo actualizar el nombre.'),
    true,
  )
})

avatarButton?.addEventListener('click', () => avatarFile?.click())

avatarFile?.addEventListener('change', async (event) => {
  const input = event.currentTarget as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  setStatus('Subiendo foto…')
  const data = new FormData()
  data.set('file', file)

  const result = await actions.account.updateAvatar(data)
  if (result.error || !result.data) {
    setStatus(result.error?.message ?? 'No se pudo subir la foto.', true)
    return
  }

  const response = await postJson('/api/auth/update-user', {
    image: result.data.url,
  })
  if (response.ok) {
    window.location.reload()
    return
  }
  setStatus(
    await getErrorMessage(response, 'No se pudo actualizar tu foto.'),
    true,
  )
})

removeAvatarButton?.addEventListener('click', async () => {
  setStatus('Quitando foto…')
  const response = await postJson('/api/auth/update-user', { image: null })
  if (response.ok) {
    window.location.reload()
    return
  }
  setStatus(await getErrorMessage(response, 'No se pudo quitar la foto.'), true)
})

passwordForm?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const mode = passwordForm.dataset.mode ?? 'change'
  const current = currentPassword?.value ?? ''
  const next = newPassword?.value ?? ''
  const confirm = confirmPassword?.value ?? ''
  setPasswordStatus('')

  if (!isSecurePassword(next)) {
    setPasswordStatus(PASSWORD_POLICY_MESSAGE, true)
    return
  }
  if (next !== confirm) {
    setPasswordStatus('Las contraseñas no coinciden.', true)
    return
  }

  if (mode === 'set') {
    const { error } = await actions.account.setPassword({ newPassword: next })
    if (error) {
      setPasswordStatus(
        error.message ?? 'No se pudo establecer la contraseña.',
        true,
      )
      return
    }
    passwordForm.reset()
    setPasswordStatus('Contraseña establecida.')
    return
  }

  const response = await postJson('/api/auth/change-password', {
    currentPassword: current,
    newPassword: next,
    revokeOtherSessions: true,
  })

  if (response.ok) {
    passwordForm.reset()
    setPasswordStatus('Contraseña actualizada.')
    return
  }
  setPasswordStatus(await passwordErrorMessage(response), true)
})

function setPasswordStatus(message: string, isError = false) {
  if (!passwordStatus) return
  passwordStatus.textContent = message
  passwordStatus.classList.toggle('status-error', isError)
}

deleteButton?.addEventListener('click', () => {
  if (!deleteDialog) return
  if (deleteError) deleteError.textContent = ''
  if (deletePassword) deletePassword.value = ''
  deleteDialog.showModal()
})

deleteDialog?.addEventListener('close', async () => {
  if (deleteDialog.returnValue !== 'delete') return

  const password = deletePassword?.value.trim() ?? ''
  const body: Record<string, unknown> = {}
  if (password) body.password = password

  const response = await postJson('/api/auth/delete-user', body)
  if (response.ok) {
    window.location.assign('/')
    return
  }

  const message = await deleteErrorMessage(response)
  if (deleteError) deleteError.textContent = message
  deleteDialog.showModal()
})

async function deleteErrorMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json()
    if (typeof payload === 'object' && payload !== null && 'code' in payload) {
      const code = (payload as { code: unknown }).code
      if (code === 'INVALID_PASSWORD') return 'La contraseña no es correcta.'
      if (code === 'SESSION_EXPIRED' || code === 'SESSION_NOT_FRESH')
        return 'Tu sesión caducó. Vuelve a iniciar sesión e inténtalo de nuevo.'
      if (code === 'CREDENTIAL_ACCOUNT_NOT_FOUND')
        return 'Tu cuenta no tiene contraseña. Vuelve a iniciar sesión e inténtalo de nuevo.'
    }
  } catch {
    // Ignore non-JSON bodies.
  }
  return 'No se pudo eliminar la cuenta. Inténtalo de nuevo.'
}

async function passwordErrorMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json()
    if (typeof payload === 'object' && payload !== null && 'code' in payload) {
      const code = (payload as { code: unknown }).code
      if (code === 'INVALID_PASSWORD')
        return 'La contraseña actual no es correcta.'
      if (code === 'CREDENTIAL_ACCOUNT_NOT_FOUND')
        return 'Tu cuenta no tiene contraseña.'
      if (code === 'PASSWORD_TOO_SHORT')
        return 'La nueva contraseña es demasiado corta.'
      if (code === 'PASSWORD_TOO_LONG')
        return 'La nueva contraseña es demasiado larga.'
    }
  } catch {
    // Ignore non-JSON bodies.
  }
  return 'No se pudo cambiar la contraseña. Inténtalo de nuevo.'
}

export {}
