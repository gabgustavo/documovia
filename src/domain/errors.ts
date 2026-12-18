/** Raised when the current request is not authenticated for a protected resource. */
export class AuthenticationRequiredError extends Error {
  readonly code = 'AUTHENTICATION_REQUIRED' as const

  constructor(message = 'Authentication required') {
    super(message)
    this.name = 'AuthenticationRequiredError'
  }
}

/** Raised when a private resource does not exist or is not accessible to the current user. */
export class ResourceNotFoundError extends Error {
  readonly code = 'RESOURCE_NOT_FOUND' as const

  constructor(message = 'Resource not found') {
    super(message)
    this.name = 'ResourceNotFoundError'
  }
}

/** Raised when the canonical document payload does not match the active schema version. */
export class InvalidDocumentError extends Error {
  readonly code = 'INVALID_DOCUMENT' as const

  constructor(message = 'Invalid document') {
    super(message)
    this.name = 'InvalidDocumentError'
  }
}
