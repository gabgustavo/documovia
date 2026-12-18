import type { ExportHtmlService } from './export-html-service'
import {
  renderPdf,
  type PdfFormat,
} from '../../infrastructure/pdf/pdf-renderer'

export interface ExportPdfResult {
  filename: string
  mimeType: 'application/pdf'
  base64: string
}

/** Builds the PDF export by rendering the standalone HTML through Chromium. */
export class ExportPdfService {
  constructor(private readonly htmlService: ExportHtmlService) {}

  async export(
    ownerId: string,
    publicId: string,
    format: PdfFormat = 'A4',
  ): Promise<ExportPdfResult> {
    const { filename, html } = await this.htmlService.export(ownerId, publicId)
    const buffer = await renderPdf(html, { format })
    return {
      filename: filename.replace(/\.html$/, '.pdf'),
      mimeType: 'application/pdf',
      base64: buffer.toString('base64'),
    }
  }
}
