import { chromium } from 'playwright'

export type PdfFormat = 'A4' | 'Letter'

export interface PdfOptions {
  format?: PdfFormat
}

const LAUNCH_TIMEOUT_MS = 30_000
const RENDER_TIMEOUT_MS = 30_000
const MAX_CONCURRENT = 2

// Simple in-process concurrency limiter: Chromium is memory-hungry, so bound
// the number of simultaneous PDF renders without blocking the event loop.
let active = 0
const waiters: Array<() => void> = []

function acquire(): Promise<void> {
  if (active < MAX_CONCURRENT) {
    active += 1
    return Promise.resolve()
  }
  return new Promise((resolve) => waiters.push(resolve))
}

function release(): void {
  const next = waiters.shift()
  if (next) next()
  else active -= 1
}

/**
 * Renders HTML to a PDF with a hardened Chromium context: JavaScript is
 * disabled, every outbound request is aborted and service workers are blocked.
 * Returns the PDF as a Buffer without writing temporary files. Timeouts and a
 * concurrency limit guard against resource exhaustion.
 */
export async function renderPdf(
  html: string,
  options: PdfOptions = {},
): Promise<Buffer> {
  await acquire()
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    browser = await chromium.launch({ timeout: LAUNCH_TIMEOUT_MS })
    const context = await browser.newContext({
      javaScriptEnabled: false,
      serviceWorkers: 'block',
    })
    try {
      const page = await context.newPage()
      await page.route('**/*', (route) => route.abort())
      await page.setContent(html, {
        waitUntil: 'load',
        timeout: RENDER_TIMEOUT_MS,
      })
      return await page.pdf({
        format: options.format ?? 'A4',
        margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
        printBackground: true,
        tagged: true,
        outline: true,
        preferCSSPageSize: false,
      })
    } finally {
      await context.close()
    }
  } finally {
    if (browser) await browser.close()
    release()
  }
}
