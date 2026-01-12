'use client';

import { forwardRef, useMemo, useState, useEffect, useRef } from 'react';
import { CheatSheetSettings, Section } from '@/types';
import { sectionsToHtml } from '@/lib/markdownParser';
import { PAPER_SIZES, MARGINS } from '@/lib/constants';

interface CheatSheetPreviewProps {
  sections: Section[];
  settings: CheatSheetSettings;
}

const CheatSheetPreview = forwardRef<HTMLDivElement, CheatSheetPreviewProps>(
  ({ sections, settings }, ref) => {
    const { orientation, columns, fontSize, fontFamily, density, paperType } = settings;
    const measureRef = useRef<HTMLDivElement>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);
    const [pageCount, setPageCount] = useState(1);
    const [usableHeight, setUsableHeight] = useState(0);

    // Fix hydration - only render after mount
    useEffect(() => {
      setMounted(true);
    }, []);

    const html = useMemo(() => sectionsToHtml(sections), [sections]);

    const fontFamilyClass = {
      sans: 'font-sans',
      serif: 'font-serif',
      mono: 'font-mono',
    }[fontFamily];

    const columnClass = {
      1: 'columns-1',
      2: 'columns-2',
      3: 'columns-3',
      4: 'columns-4',
    }[columns];

    const densityClass = {
      normal: '',
      compact: 'density-compact',
      ultra: 'density-ultra',
    }[density];

    const isCompactMargin = density === 'compact' || density === 'ultra';
    const paperDims = PAPER_SIZES[paperType][orientation];
    const margin = isCompactMargin ? MARGINS.compact : MARGINS.normal;

    // Measure content and calculate pages
    useEffect(() => {
      if (!mounted) return;

      const measureContent = () => {
        if (measureRef.current && pageRef.current) {
          const measuredContentHeight = measureRef.current.scrollHeight;
          const pageClientHeight = pageRef.current.clientHeight;

          const computedStyle = window.getComputedStyle(pageRef.current);
          const paddingTop = parseFloat(computedStyle.paddingTop);
          const paddingBottom = parseFloat(computedStyle.paddingBottom);
          const usable = pageClientHeight - paddingTop - paddingBottom;

          setUsableHeight(usable);

          if (usable > 0 && measuredContentHeight > 0) {
            const pages = Math.ceil(measuredContentHeight / usable);
            setPageCount(Math.max(1, pages));
          } else {
            setPageCount(1);
          }
        }
      };

      const timeoutId = setTimeout(measureContent, 50);
      return () => clearTimeout(timeoutId);
    }, [mounted, html, fontSize, columns, density, paperType, orientation]);

    // SSR placeholder - prevents hydration mismatch
    if (!mounted) {
      return (
        <div ref={ref} className="cheat-sheet-preview">
          <div
            className={`paper-preview ${orientation === 'landscape' ? 'landscape' : ''} ${isCompactMargin ? 'compact' : ''} ${fontFamilyClass}`}
            data-paper-type={paperType}
            style={{ fontSize: `${fontSize}pt` }}
          />
        </div>
      );
    }

    return (
      <div ref={ref} className="cheat-sheet-preview">
        {/* Hidden measuring container - no-print prevents it from appearing in print */}
        <div
          ref={measureRef}
          className={`cheat-content ${columnClass} ${densityClass} no-print`}
          style={{
            position: 'absolute',
            visibility: 'hidden',
            width: `calc(${paperDims.width}mm - ${margin * 2}mm)`,
            fontSize: `${fontSize}pt`,
          }}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Screen: Multiple page views with hard clip (NO FADE) */}
        <div className="screen-preview no-print" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {Array.from({ length: pageCount }, (_, pageIndex) => (
            <div
              key={pageIndex}
              ref={pageIndex === 0 ? pageRef : undefined}
              className={`paper-preview ${orientation === 'landscape' ? 'landscape' : ''} ${isCompactMargin ? 'compact' : ''} ${fontFamilyClass}`}
              data-paper-type={paperType}
              style={{ fontSize: `${fontSize}pt` }}
            >
              <div
                style={{
                  height: usableHeight > 0 ? `${usableHeight}px` : '100%',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    transform: `translateY(-${pageIndex * usableHeight}px)`,
                  }}
                >
                  <div
                    className={`cheat-content ${columnClass} ${densityClass}`}
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Print: Single container - browser handles pagination */}
        <div className="print-only hidden print:block">
          <div
            className={`cheat-content ${columnClass} ${densityClass} ${fontFamilyClass}`}
            style={{ fontSize: `${fontSize}pt` }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    );
  }
);

CheatSheetPreview.displayName = 'CheatSheetPreview';

export default CheatSheetPreview;
