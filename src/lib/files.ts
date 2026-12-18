export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
export const MAX_IMAGE_DIMENSION = 4096
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024
export const MAX_DOCUMENT_NODES = 5_000
export const MAX_DOCUMENT_DEPTH = 50

const SIGNATURES: Record<string, readonly number[]> = {
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/gif': [0x47, 0x49, 0x46, 0x38],
  'image/webp': [0x52, 0x49, 0x46, 0x46],
}

export interface ImageDimensions {
  width: number
  height: number
}

function matchesSignature(
  data: Uint8Array,
  signature: readonly number[],
): boolean {
  return signature.every((byte, index) => data[index] === byte)
}

function pngDimensions(data: Uint8Array): ImageDimensions | null {
  if (data.length < 24) return null
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

function gifDimensions(data: Uint8Array): ImageDimensions | null {
  if (data.length < 10) return null
  return {
    width: data[6]! | (data[7]! << 8),
    height: data[8]! | (data[9]! << 8),
  }
}

function jpegDimensions(data: Uint8Array): ImageDimensions | null {
  let offset = 2
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) return null
    const marker = data[offset + 1]
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01) {
      offset += 2
      continue
    }
    const length = (data[offset + 2]! << 8) | data[offset + 3]!
    if ((marker === 0xc0 || marker === 0xc2) && length >= 7) {
      const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
      return {
        height: view.getUint16(offset + 5),
        width: view.getUint16(offset + 7),
      }
    }
    offset += 2 + length
  }
  return null
}

function webpDimensions(data: Uint8Array): ImageDimensions | null {
  if (
    data.length < 30 ||
    String.fromCharCode(...data.subarray(0, 4)) !== 'RIFF'
  )
    return null
  const format = String.fromCharCode(...data.subarray(12, 16))
  if (format === 'VP8X') {
    return {
      width: 1 + (data[24]! | (data[25]! << 8) | (data[26]! << 16)),
      height: 1 + (data[27]! | (data[28]! << 8) | (data[29]! << 16)),
    }
  }
  if (format === 'VP8 ') {
    return {
      width: (data[26]! | (data[27]! << 8)) & 0x3fff,
      height: (data[28]! | (data[29]! << 8)) & 0x3fff,
    }
  }
  return null
}

/** Validates declared MIME type, real signature, byte size and pixel dimensions. */
export function validateImage(
  data: Uint8Array,
  declaredMimeType: string,
): ImageDimensions {
  const signature = SIGNATURES[declaredMimeType]
  if (!signature) throw new TypeError('Unsupported image type')
  if (data.byteLength === 0 || data.byteLength > MAX_UPLOAD_BYTES) {
    throw new RangeError('Image size out of bounds')
  }
  if (!matchesSignature(data, signature))
    throw new TypeError('Image signature mismatch')

  const dimensions =
    declaredMimeType === 'image/png'
      ? pngDimensions(data)
      : declaredMimeType === 'image/jpeg'
        ? jpegDimensions(data)
        : declaredMimeType === 'image/gif'
          ? gifDimensions(data)
          : webpDimensions(data)

  if (!dimensions) throw new TypeError('Unable to read image dimensions')
  if (dimensions.width <= 0 || dimensions.height <= 0)
    throw new RangeError('Invalid image dimensions')
  if (
    dimensions.width > MAX_IMAGE_DIMENSION ||
    dimensions.height > MAX_IMAGE_DIMENSION
  ) {
    throw new RangeError('Image dimensions out of bounds')
  }
  return dimensions
}
