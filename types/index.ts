export type Orientation = 'portrait' | 'landscape';
export type ColumnCount = 1 | 2 | 3 | 4;
export type Density = 'normal' | 'compact' | 'ultra';
export type PaperType = 'letter' | 'a4' | 'legal' | 'a5';

export interface Section {
  id: string;
  type: 'heading' | 'paragraph' | 'list' | 'code';
  level?: 1 | 2 | 3;
  content: string;
  items?: string[];
}

export interface CheatSheetSettings {
  orientation: Orientation;
  columns: ColumnCount;
  fontSize: number;
  fontFamily: 'sans' | 'serif' | 'mono';
  density: Density;
  paperType: PaperType;
}

export interface LayoutMetrics {
  wordCount: number;
  charCount: number;
  maxWords: number;
  maxChars: number;
  pageCount: number;
  capacityPercent: number;
}

export const DEFAULT_SETTINGS: CheatSheetSettings = {
  orientation: 'portrait',
  columns: 2,
  fontSize: 7,
  fontFamily: 'sans',
  density: 'compact',
  paperType: 'letter',
};
