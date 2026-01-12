import { CheatSheetSettings, LayoutMetrics, ColumnCount, Orientation, Density } from '@/types';
import { getUsableArea, FONT_SIZE, LINE_HEIGHT, COLUMN_GAP, CHARS_PER_MM, estimateMaxCapacity } from './constants';

/**
 * Calculate layout metrics for the given content and settings
 */
export function calculateLayoutMetrics(
  content: string,
  settings: CheatSheetSettings
): LayoutMetrics {
  const { orientation, columns, fontSize, density, paperType } = settings;
  const area = getUsableArea(paperType, orientation);

  // Word and character counts
  const charCount = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  // Get max capacity per page
  const { maxChars, maxWords } = estimateMaxCapacity(paperType, orientation, columns, fontSize, density);

  // Available height in mm
  const availableHeight = area.height;

  // Calculate column width
  const columnWidth = calculateColumnWidth(area.width, columns);

  // Line height for this density
  const lineHeight = LINE_HEIGHT[density];
  const charsPerMm = CHARS_PER_MM[density];

  // Estimate lines needed
  const fontScale = fontSize / 10;
  const charsPerLine = columnWidth * charsPerMm / fontScale;
  const totalLines = Math.ceil(charCount / charsPerLine);

  // Lines per column (split across columns)
  const linesPerColumn = Math.ceil(totalLines / columns);

  // Height per line in mm
  const lineHeightMm = (fontSize * 0.3528) * lineHeight;

  // Estimated height needed (for single page)
  const estimatedHeight = linesPerColumn * lineHeightMm;

  // Calculate how many pages are needed
  const pageCount = Math.max(1, Math.ceil(estimatedHeight / availableHeight));

  // Capacity percentage (relative to first page)
  const capacityPercent = Math.min(999, (estimatedHeight / availableHeight) * 100);

  return {
    wordCount,
    charCount,
    maxWords,
    maxChars,
    pageCount,
    capacityPercent,
  };
}

/**
 * Calculate column width accounting for gaps
 */
function calculateColumnWidth(totalWidth: number, columns: ColumnCount): number {
  if (columns === 1) return totalWidth;

  const gap = COLUMN_GAP[columns as 2 | 3 | 4] || 3;
  const totalGap = gap * (columns - 1);
  return (totalWidth - totalGap) / columns;
}

/**
 * Calculate optimal font size to fit content
 */
function calculateOptimalFontSize(
  charCount: number,
  columns: ColumnCount,
  totalWidth: number,
  availableHeight: number,
  density: Density
): number {
  const lineHeight = LINE_HEIGHT[density];
  const charsPerMm = CHARS_PER_MM[density];

  // Binary search for optimal font size
  let low = FONT_SIZE.min;
  let high = FONT_SIZE.max;
  let optimal = FONT_SIZE.default;

  while (low <= high) {
    const mid = Math.round((low + high) / 2);

    const columnWidth = calculateColumnWidth(totalWidth, columns);
    const fontScale = mid / 10;
    const charsPerLine = columnWidth * charsPerMm / fontScale;
    const totalLines = Math.ceil(charCount / charsPerLine);
    const linesPerColumn = Math.ceil(totalLines / columns);
    const lineHeightMm = (mid * 0.3528) * lineHeight;
    const estimatedHeight = linesPerColumn * lineHeightMm;

    if (estimatedHeight <= availableHeight) {
      optimal = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return Math.max(FONT_SIZE.min, optimal);
}

/**
 * Determine optimal column count based on content length and orientation
 */
export function suggestColumnCount(
  charCount: number,
  paperType: 'letter' | 'a4' | 'legal' | 'a5',
  orientation: Orientation,
  density: Density
): ColumnCount {
  const area = getUsableArea(paperType, orientation);
  const densityMultiplier = density === 'ultra' ? 1.5 : density === 'compact' ? 1.25 : 1;

  // Rough thresholds
  const charsFor1Col = area.width * area.height * 0.1 * densityMultiplier;
  const charsFor2Col = area.width * area.height * 0.25 * densityMultiplier;
  const charsFor3Col = area.width * area.height * 0.45 * densityMultiplier;

  if (charCount <= charsFor1Col) return 1;
  if (charCount <= charsFor2Col) return 2;
  if (charCount <= charsFor3Col) return 3;
  return 4;
}


/**
 * Get warning level based on metrics
 */
export function getCapacityWarningLevel(
  capacityPercent: number,
  fontSize: number
): 'ok' | 'warning' | 'danger' {
  if (capacityPercent > 100 || fontSize < FONT_SIZE.min) {
    return 'danger';
  }
  if (capacityPercent > 85 || fontSize <= FONT_SIZE.warningThreshold) {
    return 'warning';
  }
  return 'ok';
}
