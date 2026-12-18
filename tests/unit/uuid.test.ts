import { describe, expect, it } from 'vitest'
import { isPublicId, newPublicId, parsePublicId } from '../../src/lib/uuid'

describe('public identifiers', () => {
  it('generates unique UUID v4 values', () => {
    const first = newPublicId()
    const second = newPublicId()

    expect(isPublicId(first)).toBe(true)
    expect(first).not.toBe(second)
  })

  it('rejects sequential and malformed identifiers', () => {
    expect(isPublicId('1')).toBe(false)
    expect(isPublicId('550e8400-e29b-11d4-a716-446655440000')).toBe(false)
    expect(isPublicId(undefined)).toBe(false)
    expect(() => parsePublicId('documents/1')).toThrow(TypeError)
  })
})
