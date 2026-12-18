import { chromium } from 'playwright'

export type PdfFormat = 'A4' | 'Letter'

export interface PdfOptions {
  format?: PdfFormat
}

/**
 * Renders HTML to a PDF with a hardened Chromium context: JavaScript is
 * disabled, every outbound request is aborted and service workers are blocked.
 * Returns the PDF as a Buffer without writing temporary files.
 */
export async function renderPdf(
  html: string,
  options: PdfOptions = {},
): Promise<Buffer> {
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      serviceWorkers: 'block',
    })
    const page = await context.newPage()
    await page.route('**/*', (route) => route.abort())
    await page.setContent(html, { waitUntil: 'load' })
    const pdf = await page.pdf({
      format: options.format ?? 'A4',
      printBackground: true,
      tagged: true,
      outline: true,
      preferCSSPageSize: false,
    })
    await context.close()
    return pdf
  } finally {
    await browser.close()
  }
}
