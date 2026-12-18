import { postJson } from './auth-http'

const status = document.getElementById('logout-status') as HTMLElement | null

async function signOut() {
  try {
    await postJson('/api/auth/sign-out', {})
  } catch {
    // Ignore network errors: the local session is cleared regardless.
  } finally {
    if (status) status.textContent = 'Sesión cerrada. Redirigiendo…'
    window.location.assign('/')
  }
}

signOut()

export {}
