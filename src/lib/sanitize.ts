import createDOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

let purifier: ReturnType<typeof createDOMPurify> | null = null

function getPurifier(): ReturnType<typeof createDOMPurify> {
  // Lazy-load the jsdom window: it is only needed when sanitizing untrusted HTML.
  purifier ??= createDOMPurify(new JSDOM('').window)
  return purifier
}

/**
 * Sanitizes untrusted HTML for storage or rendering.
 *
 * DOMPurify is DOM-only and must be run inside a DOM; on the server we provide
 * `jsdom`. Never use `happy-dom` here (it is not a safe sanitization boundary).
 *
 * The result must not be post-processed or re-assembled: sanitize once and
 * treat the output as opaque.
 */
export function sanitizeHtml(dirty: string): string {
  return getPurifier().sanitize(dirty, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      'style',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'button',
      'textarea',
      'select',
    ],
    FORBID_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: true,
    // Allow the image data URIs produced by the standalone HTML exporter.
    ADD_DATA_URI_TAGS: ['img'],
  })
}
