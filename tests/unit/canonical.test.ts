import { describe, expect, it } from 'vitest'
import {
  CURRENT_SCHEMA_VERSION,
  emptyDocument,
  parseCanonicalDocument,
  serializeCanonicalDocument,
} from '../../src/lib/document/canonical'

describe('canonical document', () => {
  it('round-trips an empty document', () => {
    const document = emptyDocument()
    expect(
      parseCanonicalDocument(serializeCanonicalDocument(document)),
    ).toEqual(document)
  })

  it('rejects unknown nodes and unsupported versions', () => {
    expect(() =>
      parseCanonicalDocument(
        JSON.stringify({ ...emptyDocument(), content: [{ type: 'script' }] }),
      ),
    ).toThrow(TypeError)
    expect(() =>
      parseCanonicalDocument(
        JSON.stringify({ ...emptyDocument(), schemaVersion: 99 }),
      ),
    ).toThrow(TypeError)
  })

  it('stamps the active schema version', () => {
    expect(emptyDocument().schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
  })
})
