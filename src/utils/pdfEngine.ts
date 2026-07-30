import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { DetectedField } from '../types';

/**
 * Generates a filled PDF using pdf-lib based on base PDF bytes and user filled field values.
 */
export async function generateFilledPdf(
  originalPdfBytes: Uint8Array | ArrayBuffer | null,
  fields: DetectedField[],
  flatten: boolean = true
): Promise<Uint8Array> {
  let pdfDoc: PDFDocument;

  if (originalPdfBytes && originalPdfBytes.byteLength > 0) {
    try {
      pdfDoc = await PDFDocument.load(originalPdfBytes);
    } catch {
      // Fallback: create a blank document matching standard A4 dimensions (595 x 842 pt)
      pdfDoc = await PDFDocument.create();
      pdfDoc.addPage([595.28, 841.89]);
    }
  } else {
    // Create new A4 page
    pdfDoc = await PDFDocument.create();
    pdfDoc.addPage([595.28, 841.89]);
  }

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const form = pdfDoc.getForm();

  const pages = pdfDoc.getPages();

  for (const field of fields) {
    if (!field.value) continue;

    const pageIndex = Math.max(0, (field.pageNumber || 1) - 1);
    const page = pages[pageIndex] || pages[0];
    if (!page) continue;

    const { width: pageWidth, height: pageHeight } = page.getSize();

    // Convert percentage coordinates to PDF points (0,0 is bottom-left in PDF)
    const x = (field.box.x / 100) * pageWidth;
    const yTop = (field.box.y / 100) * pageHeight;
    const boxWidth = (field.box.width / 100) * pageWidth;
    const boxHeight = (field.box.height / 100) * pageHeight;

    // PDF Y coordinates count from bottom up
    const y = pageHeight - yTop - boxHeight;

    if (flatten) {
      // Draw text directly onto page canvas
      const fontSize = field.fontSize || 10;

      // Color parsing
      let textColor = rgb(0.06, 0.09, 0.16); // dark slate
      if (field.color && field.color.startsWith('#')) {
        const hex = field.color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
        const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
        const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;
        textColor = rgb(r, g, b);
      }

      page.drawText(field.value, {
        x: x + 2,
        y: y + boxHeight * 0.25, // vertical alignment
        size: fontSize,
        font: helvetica,
        color: textColor,
        maxWidth: boxWidth - 4,
      });
    } else {
      // Create AcroForm editable text field
      try {
        const textField = form.createTextField(`field_${field.id}`);
        textField.setText(field.value);
        textField.addToPage(page, {
          x,
          y,
          width: boxWidth,
          height: boxHeight,
          borderWidth: 0,
        });
      } catch (err) {
        console.warn('Could not add AcroForm field:', err);
      }
    }
  }

  return await pdfDoc.save();
}

/**
 * Downloads a Uint8Array or Blob as a file
 */
export function downloadFile(
  data: Uint8Array | string,
  fileName: string,
  mimeType: string
) {
  let blob: Blob;
  if (typeof data === 'string') {
    blob = new Blob([data], { type: mimeType });
  } else {
    blob = new Blob([data.buffer as ArrayBuffer], { type: mimeType });
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
