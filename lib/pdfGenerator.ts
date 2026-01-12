import { Section, CheatSheetSettings } from '@/types';
import { getPaperDimensions, MARGINS } from './constants';
import type { TDocumentDefinitions, Content, ContentColumns, ContentText, StyleDictionary } from 'pdfmake/interfaces';

// Lazy-loaded pdfMake instance to avoid SSR issues
let pdfMakeInstance: any = null;

async function getPdfMake() {
  if (pdfMakeInstance) return pdfMakeInstance;

  if (typeof window === 'undefined') {
    throw new Error('pdfMake can only be used in browser environment');
  }

  // Dynamic import to avoid SSR crash
  const pdfMake = (await import('pdfmake/build/pdfmake')).default;
  const pdfFontsModule: any = await import('pdfmake/build/vfs_fonts');
  // Handle different module structures (ESM vs CJS)
  const vfs = pdfFontsModule.default?.pdfMake?.vfs ||
              pdfFontsModule.pdfMake?.vfs ||
              pdfFontsModule.default;
  pdfMake.vfs = vfs;
  pdfMakeInstance = pdfMake;
  return pdfMake;
}

/**
 * Parse inline markdown to PDFMake text objects
 */
function parseInlineMarkdown(text: string): ContentText[] | string {
  // Simple regex-based parser for inline markdown
  const parts: ContentText[] = [];
  let currentIndex = 0;

  // Match **bold**, *italic*, and `code`
  const regex = /(\*\*|__)(.*?)\1|(\*|_)(.*?)\3|`([^`]+)`/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > currentIndex) {
      parts.push({ text: text.substring(currentIndex, match.index) });
    }

    // Add formatted text
    if (match[1]) {
      // Bold
      parts.push({ text: match[2], bold: true });
    } else if (match[3]) {
      // Italic
      parts.push({ text: match[4], italics: true });
    } else if (match[5]) {
      // Code
      parts.push({
        text: match[5],
        font: 'Courier',
        background: '#f0f0f0'
      });
    }

    currentIndex = regex.lastIndex;
  }

  // Add remaining text
  if (currentIndex < text.length) {
    parts.push({ text: text.substring(currentIndex) });
  }

  return parts.length > 0 ? parts : text;
}

/**
 * Convert Section[] to PDFMake Content[]
 */
function sectionsToPdfContent(
  sections: Section[],
  settings: CheatSheetSettings
): Content[] {
  const content: Content[] = [];

  for (const section of sections) {
    switch (section.type) {
      case 'heading':
        const level = section.level || 1;
        content.push({
          text: section.content,
          style: `heading${level}`,
        });
        break;

      case 'list':
        if (section.items && section.items.length > 0) {
          content.push({
            ul: section.items.map(item => parseInlineMarkdown(item)),
            style: 'list',
          });
        }
        break;

      case 'code':
        content.push({
          text: section.content,
          style: 'code',
        });
        break;

      case 'paragraph':
      default:
        const parsed = parseInlineMarkdown(section.content);
        if (Array.isArray(parsed)) {
          content.push({
            text: parsed,
            style: 'paragraph',
          });
        } else {
          content.push({
            text: parsed,
            style: 'paragraph',
          });
        }
    }
  }

  return content;
}

/**
 * Create column layout for PDFMake
 */
function createColumnLayout(
  content: Content[],
  columns: 1 | 2 | 3 | 4,
  columnGap: number
): Content {
  if (columns === 1) {
    return content as any;
  }

  // Split content evenly across columns
  const itemsPerColumn = Math.ceil(content.length / columns);
  const columnContent: Content[][] = [];

  for (let i = 0; i < columns; i++) {
    columnContent.push(
      content.slice(i * itemsPerColumn, (i + 1) * itemsPerColumn)
    );
  }

  return {
    columns: columnContent.map(col => ({
      width: '*',
      stack: col,
    })),
    columnGap: columnGap * 2.83465, // mm to points
  } as ContentColumns;
}

/**
 * Get page size string for PDFMake
 */
function getPageSize(paperType: 'letter' | 'a4' | 'legal' | 'a5'): any {
  const sizeMap: Record<string, any> = {
    letter: 'LETTER',
    a4: 'A4',
    legal: 'LEGAL',
    a5: 'A5',
  };
  return sizeMap[paperType];
}

/**
 * Get font family name
 */
function getFontFamily(fontFamily: 'sans' | 'serif' | 'mono'): string {
  const fontMap = {
    sans: 'Helvetica',
    serif: 'Times',
    mono: 'Courier',
  };
  return fontMap[fontFamily];
}

/**
 * Generate PDF document definition
 */
export function generatePdfDefinition(
  sections: Section[],
  settings: CheatSheetSettings,
  originalContent: string
): TDocumentDefinitions {
  const { paperType, orientation, columns, fontSize, fontFamily, density } = settings;

  const dimensions = getPaperDimensions(paperType, orientation);
  const isCompactMargin = density === 'compact' || density === 'ultra';
  const margin = isCompactMargin ? MARGINS.compact : MARGINS.normal;

  // Convert sections to PDF content
  const pdfContent = sectionsToPdfContent(sections, settings);

  // Apply column layout
  const columnGap = columns > 1 ? (columns === 2 ? 3 : columns === 3 ? 2.5 : 2) : 0;
  const layoutContent = createColumnLayout(pdfContent, columns, columnGap);

  // Line height multipliers
  const lineHeightMap = {
    normal: 1.12,
    compact: 1.02,
    ultra: 0.95,
  };

  // Create styles
  const styles: StyleDictionary = {
    heading1: {
      fontSize: fontSize * 1.02,
      bold: true,
      margin: [0, 0, 0, 1],
      decoration: 'underline',
    },
    heading2: {
      fontSize: fontSize * 0.95,
      bold: true,
      margin: [0, 1, 0, 0.5],
    },
    heading3: {
      fontSize: fontSize * 0.9,
      bold: true,
      margin: [0, 0.5, 0, 0.3],
    },
    paragraph: {
      margin: [0, 0, 0, 0.5],
    },
    list: {
      margin: [0, 0, 0, 0.5],
    },
    code: {
      font: 'Courier',
      fontSize: fontSize * 0.88,
      background: '#f5f5f5',
      margin: [0, 0, 0, 1],
    },
  };

  return {
    pageSize: getPageSize(paperType),
    pageOrientation: orientation,
    pageMargins: [
      margin * 2.83465, // left (mm to points)
      margin * 2.83465, // top
      margin * 2.83465, // right
      margin * 2.83465  // bottom
    ],

    content: layoutContent,

    defaultStyle: {
      font: getFontFamily(fontFamily),
      fontSize: fontSize,
      lineHeight: lineHeightMap[density],
    },

    styles,

    // Store original content in metadata for re-import
    info: {
      title: 'Cheat Sheet',
      author: 'Cheat Sheet Generator',
      subject: `Settings: ${JSON.stringify(settings)}`,
      keywords: `cheatsheet,${paperType},originalContent:${originalContent}`,
    },
  };
}

/**
 * Generate and download PDF
 */
export async function generateAndDownloadPdf(
  sections: Section[],
  settings: CheatSheetSettings,
  originalContent: string,
  filename: string = 'cheat-sheet.pdf'
): Promise<void> {
  const docDefinition = generatePdfDefinition(sections, settings, originalContent);

  // Get lazy-loaded pdfMake instance
  const pdfMake = await getPdfMake();

  return new Promise((resolve, reject) => {
    try {
      const pdfDocGenerator = pdfMake.createPdf(docDefinition);
      pdfDocGenerator.download(filename, () => {
        resolve();
      });
    } catch (error) {
      reject(error);
    }
  });
}
