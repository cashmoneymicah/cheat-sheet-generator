import { Section } from '@/types';

/**
 * Parse raw text/markdown into structured sections
 */
export function parseContent(text: string): Section[] {
  const lines = text.split('\n');
  const sections: Section[] = [];
  let currentSection: Section | null = null;
  let listItems: string[] = [];
  let codeBlock: string[] = [];
  let inCodeBlock = false;

  const flushList = () => {
    if (listItems.length > 0 && currentSection) {
      sections.push({
        ...currentSection,
        type: 'list',
        items: [...listItems],
      });
      listItems = [];
      currentSection = null;
    }
  };

  const flushCode = () => {
    if (codeBlock.length > 0) {
      sections.push({
        id: `code-${sections.length}`,
        type: 'code',
        content: codeBlock.join('\n'),
      });
      codeBlock = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Code block handling
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        flushList();
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlock.push(line);
      continue;
    }

    // Empty line
    if (!trimmed) {
      flushList();
      continue;
    }

    // Heading detection
    const h1Match = trimmed.match(/^#\s+(.+)$/);
    const h2Match = trimmed.match(/^##\s+(.+)$/);
    const h3Match = trimmed.match(/^###\s+(.+)$/);

    if (h1Match) {
      flushList();
      sections.push({
        id: `h1-${sections.length}`,
        type: 'heading',
        level: 1,
        content: h1Match[1],
      });
      continue;
    }

    if (h2Match) {
      flushList();
      sections.push({
        id: `h2-${sections.length}`,
        type: 'heading',
        level: 2,
        content: h2Match[1],
      });
      continue;
    }

    if (h3Match) {
      flushList();
      sections.push({
        id: `h3-${sections.length}`,
        type: 'heading',
        level: 3,
        content: h3Match[1],
      });
      continue;
    }

    // List item detection (- or * or numbered)
    const listMatch = trimmed.match(/^[-*]\s+(.+)$/) || trimmed.match(/^\d+\.\s+(.+)$/);
    if (listMatch) {
      if (!currentSection) {
        currentSection = {
          id: `list-${sections.length}`,
          type: 'list',
          content: '',
          items: [],
        };
      }
      listItems.push(listMatch[1]);
      continue;
    }

    // Regular paragraph
    flushList();
    sections.push({
      id: `p-${sections.length}`,
      type: 'paragraph',
      content: trimmed,
    });
  }

  // Flush remaining
  flushList();
  flushCode();

  return sections;
}

/**
 * Convert sections back to HTML for rendering
 */
export function sectionsToHtml(sections: Section[]): string {
  return sections.map(section => {
    switch (section.type) {
      case 'heading':
        const tag = `h${section.level || 1}`;
        return `<${tag}>${escapeHtml(section.content)}</${tag}>`;

      case 'list':
        if (section.items && section.items.length > 0) {
          const items = section.items.map(item => `<li>${escapeHtml(item)}</li>`).join('');
          return `<ul>${items}</ul>`;
        }
        return '';

      case 'code':
        return `<pre><code>${escapeHtml(section.content)}</code></pre>`;

      case 'paragraph':
      default:
        return `<p>${formatInlineMarkdown(section.content)}</p>`;
    }
  }).join('\n');
}

/**
 * Format inline markdown (bold, italic, code)
 */
function formatInlineMarkdown(text: string): string {
  let result = escapeHtml(text);

  // Bold: **text** or __text__
  result = result.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  result = result.replace(/__(.+?)__/g, '<strong>$1</strong>');

  // Italic: *text* or _text_
  result = result.replace(/\*(.+?)\*/g, '<em>$1</em>');
  result = result.replace(/_(.+?)_/g, '<em>$1</em>');

  // Inline code: `code`
  result = result.replace(/`(.+?)`/g, '<code>$1</code>');

  return result;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Estimate content length for optimization
 */
export function estimateContentLength(sections: Section[]): number {
  return sections.reduce((total, section) => {
    switch (section.type) {
      case 'heading':
        return total + section.content.length + 20; // Extra for styling
      case 'list':
        return total + (section.items?.reduce((sum, item) => sum + item.length + 5, 0) || 0);
      case 'code':
        return total + section.content.length * 1.2; // Code takes more space
      case 'paragraph':
      default:
        return total + section.content.length;
    }
  }, 0);
}
