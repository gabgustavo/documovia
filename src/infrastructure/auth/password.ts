import { argon2, randomBytes, timingSafeEqual } from 'node:crypto'

/**
 * Argon2id password hashing with Node's native crypto implementation.
 *
 * PHC string format:
 *   $argon2id$v=19$m=19456,t=2,p=1$<base64url nonce>$<base64url tag>
 */

const ALGORITHM = 'argon2id' as const
const VERSION = 19
const MEMORY_KIB = 19456
const PASSES = 2
const PARALLELISM = 1
const TAG_LENGTH = 32
const NONCE_BYTES = 16

const PHC_PATTERN =
  /^\$argon2id\$v=19\$m=19456,t=2,p=1\$([A-Za-z0-9_-]{22})\$([A-Za-z0-9_-]{43})$/

function assertNativeArgon2Available(): void {
  if (typeof argon2 !== 'function') {
    throw new Error(
      'Native argon2 is unavailable; upgrade Node.js to a release that provides node:crypto.argon2',
    )
  }
}

function derive(password: string, nonce: Buffer): Promise<Buffer> {
  assertNativeArgon2Available()
  return new Promise((resolve, reject) => {
    argon2(
      ALGORITHM,
      {
        message: Buffer.from(password, 'utf8'),
        nonce,
        memory: MEMORY_KIB,
        passes: PASSES,
        parallelism: PARALLELISM,
        tagLength: TAG_LENGTH,
      },
      (error, derivedKey) => {
        if (error) {
          reject(error)
          return
        }
        resolve(Buffer.from(derivedKey))
      },
    )
  })
}

/** Hashes a password with Argon2id and a CSPRNG nonce (16 bytes). */
export async function hashPassword(password: string): Promise<string> {
  const nonce = randomBytes(NONCE_BYTES)
  const tag = await derive(password, nonce)
  return `$${ALGORITHM}$v=${VERSION}$m=${MEMORY_KIB},t=${PASSES},p=${PARALLELISM}$${nonce.toString('base64url')}$${tag.toString('base64url')}`
}

/** Verifies a PHC-formatted Argon2id hash in constant time. */
export async function verifyPassword(
  hash: string,
  password: string,
): Promise<boolean> {
  const match = PHC_PATTERN.exec(hash)
  if (!match) {
    return false
  }
  const nonce = Buffer.from(match[1]!, 'base64url')
  const expected = Buffer.from(match[2]!, 'base64url')
  if (nonce.length !== NONCE_BYTES || expected.length !== TAG_LENGTH) {
    return false
  }
  const actual = await derive(password, nonce)
  return timingSafeEqual(actual, expected)
}
