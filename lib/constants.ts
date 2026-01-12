import type { PaperType, Orientation } from '@/types';

// Paper size definitions (all dimensions in millimeters)
export const PAPER_SIZES = {
  letter: {
    portrait: { width: 215.9, height: 279.4 },  // 8.5" × 11"
    landscape: { width: 279.4, height: 215.9 },
    displayName: 'US Letter (8.5" × 11")',
  },
  a4: {
    portrait: { width: 210, height: 297 },
    landscape: { width: 297, height: 210 },
    displayName: 'A4 (210mm × 297mm)',
  },
  legal: {
    portrait: { width: 215.9, height: 355.6 },  // 8.5" × 14"
    landscape: { width: 355.6, height: 215.9 },
    displayName: 'Legal (8.5" × 14")',
  },
  a5: {
    portrait: { width: 148, height: 210 },
    landscape: { width: 210, height: 148 },
    displayName: 'A5 (148mm × 210mm)',
  },
} as const;

// Margins in mm
export const MARGINS = {
  normal: 6,
  compact: 4,
} as const;

// Helper function to get paper dimensions
export function getPaperDimensions(
  paperType: PaperType,
  orientation: Orientation
) {
  return PAPER_SIZES[paperType][orientation];
}

// Helper function to get usable area after margins
export function getUsableArea(
  paperType: PaperType,
  orientation: Orientation
) {
  const paper = getPaperDimensions(paperType, orientation);
  return {
    width: paper.width - (MARGINS.compact * 2),
    height: paper.height - (MARGINS.compact * 2),
  };
}

// Font size limits
export const FONT_SIZE = {
  min: 5,
  max: 12,
  default: 7,
  warningThreshold: 6,
};

// Characters per mm at different densities (recalibrated for accuracy)
export const CHARS_PER_MM = {
  normal: 1.8,
  compact: 2.0,
  ultra: 2.2,
} as const;

// Line height multipliers
export const LINE_HEIGHT = {
  normal: 1.12,
  compact: 1.02,
  ultra: 0.95,
} as const;

// Column gaps in mm
export const COLUMN_GAP = {
  1: 0,
  2: 3,
  3: 2.5,
  4: 2,
} as const;

// Calculate max capacity
export function estimateMaxCapacity(
  paperType: PaperType,
  orientation: 'portrait' | 'landscape',
  columns: 1 | 2 | 3 | 4,
  fontSize: number,
  density: 'normal' | 'compact' | 'ultra'
): { maxChars: number; maxWords: number} {
  const area = getUsableArea(paperType, orientation);
  const lineHeight = LINE_HEIGHT[density];
  const charsPerMm = CHARS_PER_MM[density];

  const gap = COLUMN_GAP[columns];
  const totalGap = gap * (columns - 1);
  const columnWidth = (area.width - totalGap) / columns;

  const fontScale = fontSize / 10;
  const charsPerLine = columnWidth * charsPerMm / fontScale;
  const lineHeightMm = fontSize * 0.3528 * lineHeight;
  const linesPerColumn = Math.floor(area.height / lineHeightMm);

  const totalLines = linesPerColumn * columns;
  const maxChars = Math.floor(totalLines * charsPerLine);
  const maxWords = Math.floor(maxChars / 5.5);

  return { maxChars, maxWords };
}
