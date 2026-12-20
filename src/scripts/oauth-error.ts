const error = document.getElementById('auth-error') as HTMLElement | null

function oauthErrorMessage(code: string): string {
  switch (code) {
    case 'account_not_linked':
      return 'Este correo ya está registrado con correo y contraseña. Inicia sesión con tu correo y contraseña.'
    case 'email_not_verified':
      return 'Tu correo no está verificado. Revisa tu bandeja de entrada.'
    case 'oauth_provider_not_found':
      return 'Este proveedor no está configurado.'
    case 'invalid_code':
    case 'state_mismatch':
    case 'state_not_found':
      return 'La sesión de autenticación expiró. Inténtalo de nuevo.'
    case 'unable_to_link_account':
      return 'No se pudo vincular la cuenta. Inténtalo de nuevo.'
    case 'email_does_not_match':
      return 'El correo del proveedor no coincide con tu cuenta.'
    case 'account_already_linked_to_different_user':
      return 'Esta cuenta ya está vinculada a otro usuario.'
    case 'email_not_found':
      return 'No se pudo obtener tu correo del proveedor.'
    default:
      return 'Ocurrió un error al iniciar sesión. Inténtalo de nuevo.'
  }
}

if (error) {
  const code = new URLSearchParams(window.location.search).get('error')
  if (code) error.textContent = oauthErrorMessage(code)
}

export {}
