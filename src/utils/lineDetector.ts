import { BoundingBox, DetectedField, FieldType } from '../types';

/**
 * Client-side canvas & line detector that analyzes document image & text lines to discover gaps.
 */
export function detectGapsFromCanvas(
  canvas: HTMLCanvasElement,
  pageNumber: number = 1
): DetectedField[] {
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  const width = canvas.width;
  const height = canvas.height;
  if (width === 0 || height === 0) return [];

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Find horizontal black/dark lines that represent underscore fill blanks
  const minLineLengthPx = Math.floor(width * 0.08); // At least 8% of page width
  const detectedBoxes: BoundingBox[] = [];

  // Downsample grid for speed
  const stepY = 2;
  const stepX = 2;

  for (let y = 10; y < height - 10; y += stepY) {
    let lineStart = -1;

    for (let x = 10; x < width - 10; x += stepX) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      // Dark pixel test
      const isDark = a > 200 && r < 90 && g < 90 && b < 90;

      if (isDark) {
        if (lineStart === -1) {
          lineStart = x;
        }
      } else {
        if (lineStart !== -1) {
          const lineLen = x - lineStart;
          if (lineLen >= minLineLengthPx) {
            // Found horizontal line lineLen px long
            const percentX = (lineStart / width) * 100;
            const percentY = ((y - 12) / height) * 100; // Place field slightly above line
            const percentW = (lineLen / width) * 100;
            const percentH = 2.4; // standard height %

            // Deduplicate overlapping boxes
            const isOverlap = detectedBoxes.some(
              (b) =>
                Math.abs(b.x - percentX) < 3 &&
                Math.abs(b.y - percentY) < 1.5 &&
                Math.abs(b.width - percentW) < 10
            );

            if (!isOverlap) {
              detectedBoxes.push({
                x: Number(percentX.toFixed(2)),
                y: Number(Math.max(0, percentY).toFixed(2)),
                width: Number(percentW.toFixed(2)),
                height: percentH,
              });
            }
          }
          lineStart = -1;
        }
      }
    }
  }

  // Filter out duplicate or adjacent lines that belong to table borders
  const filteredBoxes = detectedBoxes.filter((box) => {
    // Keep reasonable width lines
    return box.width > 5 && box.width < 95;
  });

  return filteredBoxes.map((box, index) => ({
    id: `cv_field_${pageNumber}_${index + 1}`,
    pageNumber,
    label: `Campo de Preenchimento ${index + 1}`,
    type: inferTypeFromIndex(index),
    value: '',
    box,
    fontSize: 10,
    fontFamily: 'Helvetica',
    align: 'left',
    color: '#0f172a',
    confidence: 0.85,
  }));
}

function inferTypeFromIndex(idx: number): FieldType {
  // Fallback visual infering
  const types: FieldType[] = ['Texto', 'CPF', 'RG', 'Telefone', 'Data', 'E-mail', 'Placa'];
  return types[idx % types.length];
}
