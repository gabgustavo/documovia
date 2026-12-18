import type { Session, User } from 'better-auth'
import { AuthenticationRequiredError } from '../domain/errors'
import { getAuth } from '../infrastructure/auth'

export interface AuthSession {
  session: Session
  user: User
}

/** Resolves the current session with Better Auth's server-side validation. */
export async function resolveSession(
  headers: Headers,
): Promise<AuthSession | null> {
  return getAuth().api.getSession({ headers })
}

/** Returns the authenticated user, throwing when the request is anonymous. */
export async function requireUser(
  headers: Headers,
): Promise<{ id: string; email: string | null }> {
  const result = await resolveSession(headers)
  if (!result) throw new AuthenticationRequiredError()
  return { id: result.user.id, email: result.user.email ?? null }
}
