'use client';

import { useCallback } from 'react';

type PaperType = 'letter' | 'a4' | 'legal' | 'a5';
type Orientation = 'portrait' | 'landscape';

interface PrintButtonProps {
  disabled?: boolean;
  paperType?: PaperType;
  orientation?: Orientation;
}

// Paper sizes for @page CSS rule
const PAGE_SIZES: Record<PaperType, string> = {
  letter: '8.5in 11in',
  a4: '210mm 297mm',
  legal: '8.5in 14in',
  a5: '148mm 210mm',
};

export default function PrintButton({
  disabled = false,
  paperType = 'letter',
  orientation = 'portrait',
}: PrintButtonProps) {

  const handlePrint = useCallback(() => {
    // Get the correct page size
    const size = PAGE_SIZES[paperType];
    const pageSize = orientation === 'landscape'
      ? size.split(' ').reverse().join(' ')
      : size;

    // Create dynamic style for @page
    const styleId = 'dynamic-print-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement;

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      @page {
        size: ${pageSize};
        margin: 0;
      }
    `;

    // Trigger print
    window.print();
  }, [paperType, orientation]);

  return (
    <button
      onClick={handlePrint}
      disabled={disabled}
      aria-label="Print or save as PDF"
      className={`win7-button win7-button-primary w-full py-2 ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      Print / Save as PDF
    </button>
  );
}
