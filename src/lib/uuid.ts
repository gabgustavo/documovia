import { randomUUID } from 'node:crypto'

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Creates a public, non-sequential identifier using the CSPRNG. */
export function newPublicId(): string {
  return randomUUID()
}

/** Validates that a value is a UUID v4 before using it as a public identifier. */
export function isPublicId(value: unknown): value is string {
  return typeof value === 'string' && UUID_V4_PATTERN.test(value)
}

/** Validates and returns a public identifier, or throws a domain error. */
export function parsePublicId(value: unknown): string {
  if (!isPublicId(value)) {
    throw new TypeError('Invalid public identifier')
  }
  return value
}
