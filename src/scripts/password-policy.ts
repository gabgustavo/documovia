export const MIN_PASSWORD_LENGTH = 10

export const PASSWORD_POLICY_MESSAGE =
  'La contraseña debe tener al menos 10 caracteres e incluir letras, números y un carácter especial.'

export const PASSWORD_POLICY_HINT =
  'Al menos 10 caracteres, con letras, números y un carácter especial.'

const LETTER = /[a-zA-Z]/
const DIGIT = /[0-9]/
const SPECIAL = /[^a-zA-Z0-9]/

export function isSecurePassword(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    LETTER.test(password) &&
    DIGIT.test(password) &&
    SPECIAL.test(password)
  )
}
