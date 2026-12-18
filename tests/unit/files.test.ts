import { describe, expect, it } from 'vitest'
import { validateImage } from '../../src/lib/files'

function fakePng(width: number, height: number): Uint8Array {
  const data = new Uint8Array(24)
  data.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const view = new DataView(data.buffer)
  view.setUint32(16, width)
  view.setUint32(20, height)
  return data
}

describe('image validation', () => {
  it('accepts a valid PNG signature and dimensions', () => {
    expect(validateImage(fakePng(640, 480), 'image/png')).toEqual({
      width: 640,
      height: 480,
    })
  })

  it('rejects a signature mismatch and oversized dimensions', () => {
    expect(() => validateImage(new Uint8Array([1, 2, 3]), 'image/png')).toThrow(
      TypeError,
    )
    expect(() => validateImage(fakePng(5000, 10), 'image/png')).toThrow(
      RangeError,
    )
  })
})
