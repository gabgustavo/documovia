/** Client-only helpers to trigger file downloads without a native download UI. */

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function downloadHtmlFile(filename: string, html: string): void {
  downloadBlob(filename, new Blob([html], { type: 'text/html;charset=utf-8' }))
}

export function downloadPdfFile(filename: string, base64: string): void {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
  downloadBlob(filename, new Blob([bytes], { type: 'application/pdf' }))
}
