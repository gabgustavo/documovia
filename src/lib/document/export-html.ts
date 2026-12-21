import {
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  type CanonicalNode,
} from './canonical'
import { renderDocument } from './renderer'

const EXPORT_CSS = `
:root { --ink: #0f172a; --muted: #475569; --border: #cbd5e1; --accent: #14b8a6; }
* { box-sizing: border-box; }
body { margin: 0; background: #f8fafc; color: var(--ink); font-family: Georgia, 'Times New Roman', serif; line-height: 1.7; }
.document { max-width: 52rem; margin: 0 auto; padding: 3rem 1.5rem; font-size: 1.0625rem; overflow-wrap: break-word; }
.document .document-title { margin: 0 0 1.75rem; line-height: 1.2; font-size: 2rem; font-weight: 700; letter-spacing: -0.01em; }
.document h1, .document h2, .document h3, .document h4, .document h5, .document h6 { line-height: 1.25; margin: 1.5em 0 0.5em; }
.document p, .document ul, .document ol, .document blockquote, .document pre, .document hr, .document [data-shape] { margin-block: 0.9em; }
.document img { max-width: 100%; height: auto; }
.document .table-scroll { margin-block: 0.9em; overflow-x: auto; max-width: 100%; }
.document table { border-collapse: collapse; width: 100%; }
.document th, .document td { border: 1px solid var(--border); padding: 0.5rem 0.75rem; text-align: left; }
.document th { background: #f1f5f9; font-weight: 700; }
.document blockquote { border-left: 4px solid var(--accent); margin-left: 0; padding-left: 1rem; color: var(--muted); }
.document pre { background: #f1f5f9; padding: 1rem; border-radius: 8px; overflow-x: auto; }
.document code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em; }
.document hr { border: 0; border-top: 1px solid var(--border); }
.document a { color: #2563eb; }
.document [data-shape] { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.25rem; padding: 1.5rem; text-align: center; min-width: 40%; }
.document [data-shape][data-size='small'] { max-width: 45%; }
.document [data-shape][data-size='medium'] { max-width: 70%; }
.document [data-shape][data-size='large'] { max-width: 100%; }
.document [data-shape][data-variant='rounded'] { border-radius: 1rem; }
.document [data-shape][data-variant='square'] { border-radius: 0; }
.document [data-shape][data-variant='pill'] { border-radius: 999px; }
.document [data-shape][data-variant='circle'] { border-radius: 50%; aspect-ratio: 1; }
@media print {
  body { background: #fff; }
  .document { max-width: none; padding: 0; }
  .document .document-title { font-size: 1.8rem; }
  .document table { table-layout: fixed; }
  .document th, .document td { overflow-wrap: break-word; }
  .document pre { white-space: pre-wrap; word-break: break-word; }
  .document h1, .document h2, .document h3, .document h4, .document h5, .document h6 { break-after: avoid-page; page-break-after: avoid; }
  .document table, .document tr, .document [data-shape], .document img, .document blockquote, .document pre { break-inside: avoid-page; page-break-inside: avoid; }
  .document p { orphans: 3; widows: 3; }
}
`

export interface StandaloneHtmlOptions {
  title: string
  content: CanonicalNode[]
  resolveImage?: (src: string) => string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Builds a complete, self-contained HTML document from canonical content.
 * Resources are inlined by the caller through `resolveImage`; CSS is embedded;
 * no external requests are made. The canonical JSON is embedded as inert data
 * so the editable content can be reconstructed on import.
 */
export function buildStandaloneHtml(options: StandaloneHtmlOptions): string {
  const bodyHtml = renderDocument(options.content, {
    resolveImage: options.resolveImage,
  })

  const canonical = JSON.stringify({
    kind: 'documovia-document',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    formatVersion: CURRENT_FORMAT_VERSION,
    content: options.content,
  })
  // Escape "<" so the JSON cannot prematurely close its <script> container.
  const safeJson = canonical.replace(/</g, '\\u003c')

  const title = escapeHtml(options.title)

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Documovia">
<meta name="author" content="Luis Avila">
<link rel="author" href="https://github.com/gabgustavo/">
<meta name="documovia-format-version" content="${CURRENT_FORMAT_VERSION}">
<meta name="documovia-schema-version" content="${CURRENT_SCHEMA_VERSION}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>${title}</title>
<style>${EXPORT_CSS}</style>
</head>
<body>
<article class="document">
${title ? `<h1 class="document-title">${title}</h1>\n` : ''}${bodyHtml}
</article>
<script type="application/json" id="documovia-content">${safeJson}</script>
</body>
</html>
`
}
