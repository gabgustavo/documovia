import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, type Browser } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// The generator requires a downloaded Chromium (`pnpm exec playwright install chromium`).
// Skip cleanly on CI environments where the browser is not provisioned.
const browserAvailable = existsSync(chromium.executablePath())

let browser: Browser

beforeAll(async () => {
  browser = await chromium.launch()
})

afterAll(async () => {
  await browser.close()
})

async function renderPdf(
  html: string,
): Promise<{ bytes: Buffer; text: string }> {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    serviceWorkers: 'block',
  })
  const page = await context.newPage()
  // Reject any outbound request: the generator must never fetch external resources.
  await page.route('**/*', (route) => route.abort())
  await page.setContent(html)

  const bytes = await page.pdf({
    format: 'A4',
    printBackground: true,
    tagged: true,
    outline: true,
  })
  await context.close()

  const dir = mkdtempSync(join(tmpdir(), 'documovia-pdf-'))
  const pdfPath = join(dir, 'out.pdf')
  writeFileSync(pdfPath, bytes)
  let text = ''
  try {
    text = execFileSync('pdftotext', [pdfPath, '-'], { encoding: 'utf8' })
  } catch {
    // Leave text empty when extraction is unavailable.
  }
  rmSync(dir, { recursive: true, force: true })
  return { bytes, text }
}

describe.skipIf(!browserAvailable)(
  'PDF export proof of concept',
  () => {
    it('produces searchable text that is not rasterized', async () => {
      const { bytes, text } = await renderPdf(`
      <h1>Informe del proyecto</h1>
      <p>Documento con texto seleccionable y buscable.</p>
      <table><tr><th>Columna</th><th>Valor</th></tr><tr><td>Alpha</td><td>42</td></tr></table>
    `)

      const raw = bytes.toString('latin1')
      expect(raw.startsWith('%PDF-')).toBe(true)
      expect(raw).toContain('/Font')

      // Extracted text (pdftotext) proves the content is real, searchable text
      // rather than a rasterized image of the page.
      expect(text).toContain('Informe del proyecto')
      expect(text).toContain('seleccionable y buscable')
      expect(text).toContain('Alpha')
    })

    it('does not execute scripts and embeds data-URI images', async () => {
      const png =
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

      const { bytes, text } = await renderPdf(`
      <h1>Título original</h1>
      <script>document.querySelector('h1').textContent = 'PWNED'</script>
      <img src="${png}" alt="Logo">
    `)

      const raw = bytes.toString('latin1')
      // The content stream is text-based and the image is embedded as a resource.
      expect(raw).toContain('/Font')
      expect(raw).toContain('/Image')
      // Scripts are disabled in the hardened context, so the heading remains intact.
      expect(text).toContain('Título original')
      expect(text).not.toContain('PWNED')
    })
  },
  60_000,
)
