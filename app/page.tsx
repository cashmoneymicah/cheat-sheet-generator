'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import CheatSheetPreview from '@/components/CheatSheetPreview';
import PrintButton from '@/components/PrintButton';
import { parseContent } from '@/lib/markdownParser';
import { calculateLayoutMetrics } from '@/lib/layoutEngine';
import { CheatSheetSettings, DEFAULT_SETTINGS, ColumnCount, Density, PaperType } from '@/types';
import { PAPER_SIZES } from '@/lib/constants';
import { parseFile } from '@/lib/fileParser';
import { useDebouncedLocalStorage, useLocalStorage } from '@/hooks/useLocalStorage';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

export default function Home() {
  const [content, setContent, isSaving] = useDebouncedLocalStorage('cheatsheet-content', '', 1000);
  const [settings, setSettings] = useLocalStorage<CheatSheetSettings>('cheatsheet-settings', DEFAULT_SETTINGS);
  const [zoom, setZoom] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onPrint: () => content && window.print(),
    onClear: () => setContent(''),
    onZoomIn: () => setZoom((z) => Math.min(200, z + 25)),
    onZoomOut: () => setZoom((z) => Math.max(25, z - 25)),
    onZoomReset: () => setZoom(100),
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sections = useMemo(() => parseContent(content), [content]);
  const metrics = useMemo(() => calculateLayoutMetrics(content, settings), [content, settings]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setFileError(null);

    try {
      const text = await parseFile(file);
      setContent(text);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to parse file';
      setFileError(message);
      console.error('File parsing error:', error);
    } finally {
      setIsProcessing(false);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <>
      {/* Print-only: Show just the cheat sheet */}
      <div className="hidden print:block">
        {content && (
          <CheatSheetPreview
            sections={sections}
            settings={settings}
          />
        )}
      </div>

      {/* Screen-only: Full UI */}
      <div className="h-screen p-5 no-print">
        <div className="win7-window">
        {/* Title Bar */}
        <div className="win7-titlebar">
          <svg className="win7-titlebar-icon" viewBox="0 0 16 16">
            <rect x="1" y="1" width="14" height="14" rx="2" fill="#3665a3"/>
            <rect x="3" y="4" width="10" height="1.5" fill="white"/>
            <rect x="3" y="7" width="10" height="1.5" fill="white"/>
            <rect x="3" y="10" width="6" height="1.5" fill="white"/>
          </svg>
          <span className="win7-titlebar-text">Cheat Sheet Generator</span>
          <div className="win7-controls" aria-hidden="true">
            <button className="win7-btn-minimize" tabIndex={-1}>─</button>
            <button className="win7-btn-maximize" tabIndex={-1}>□</button>
            <button className="win7-btn-close" tabIndex={-1}>✕</button>
          </div>
        </div>

        {/* Window Body */}
        <div className="win7-body">
          {/* Left Sidebar */}
          <div className="win7-sidebar">
            {/* Input Group */}
            <div className="win7-groupbox flex-1 flex flex-col">
              <div className="win7-groupbox-title">Input</div>
              <div className="win7-groupbox-content flex-1 flex flex-col">
                <label htmlFor="content-input" className="sr-only">Enter your notes</label>
                <textarea
                  id="content-input"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste your notes here...

Supports Markdown:
# Heading 1
## Heading 2
- Bullet points
**bold** *italic* `code`"
                  className="win7-textarea w-full flex-1 min-h-0"
                  aria-describedby="markdown-hint"
                />
                <div className="flex gap-2 mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.markdown,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    aria-label="Upload file"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="win7-button flex-1"
                    disabled={isProcessing}
                    aria-label="Browse for file to upload"
                  >
                    {isProcessing ? 'Processing...' : 'Browse...'}
                  </button>
                  <button
                    onClick={() => setContent('')}
                    className="win7-button"
                    disabled={isProcessing}
                    aria-label="Clear all content"
                  >
                    Clear
                  </button>
                </div>
                {fileError && (
                  <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                    {fileError}
                  </div>
                )}
              </div>
            </div>

            {/* Layout Options */}
            <div className="win7-groupbox">
              <div className="win7-groupbox-title">Layout Options</div>
              <div className="win7-groupbox-content space-y-2">
                {/* Density */}
                <div>
                  <span className="win7-label" id="density-label">Density:</span>
                  <div className="win7-toggle-group" role="group" aria-labelledby="density-label">
                    {(['normal', 'compact', 'ultra'] as Density[]).map((d) => (
                      <button
                        key={d}
                        onClick={() => setSettings({ ...settings, density: d })}
                        className={`win7-toggle-btn capitalize ${settings.density === d ? 'active' : ''}`}
                        aria-pressed={settings.density === d}
                        aria-label={`${d} density`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paper Size */}
                <div>
                  <span className="win7-label" id="paper-label">Paper Size:</span>
                  <div className="win7-toggle-group" role="group" aria-labelledby="paper-label">
                    {(['letter', 'a4', 'legal', 'a5'] as PaperType[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => setSettings({ ...settings, paperType: type })}
                        className={`win7-toggle-btn uppercase ${settings.paperType === type ? 'active' : ''}`}
                        aria-pressed={settings.paperType === type}
                        aria-label={`${type} paper size`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Orientation */}
                <div>
                  <span className="win7-label" id="orientation-label">Orientation:</span>
                  <div className="win7-toggle-group" role="group" aria-labelledby="orientation-label">
                    <button
                      onClick={() => setSettings({ ...settings, orientation: 'portrait' })}
                      className={`win7-toggle-btn ${settings.orientation === 'portrait' ? 'active' : ''}`}
                      aria-pressed={settings.orientation === 'portrait'}
                      aria-label="Portrait orientation"
                    >
                      Portrait
                    </button>
                    <button
                      onClick={() => setSettings({ ...settings, orientation: 'landscape' })}
                      className={`win7-toggle-btn ${settings.orientation === 'landscape' ? 'active' : ''}`}
                      aria-pressed={settings.orientation === 'landscape'}
                      aria-label="Landscape orientation"
                    >
                      Landscape
                    </button>
                  </div>
                </div>

                {/* Columns */}
                <div>
                  <span className="win7-label" id="columns-label">Columns:</span>
                  <div className="win7-toggle-group" role="group" aria-labelledby="columns-label">
                    {([1, 2, 3, 4] as ColumnCount[]).map((col) => (
                      <button
                        key={col}
                        onClick={() => setSettings({ ...settings, columns: col })}
                        className={`win7-toggle-btn ${settings.columns === col ? 'active' : ''}`}
                        aria-pressed={settings.columns === col}
                        aria-label={`${col} column${col > 1 ? 's' : ''}`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div>
                  <label htmlFor="font-size-slider" className="win7-label">Font Size: {settings.fontSize}pt</label>
                  <input
                    id="font-size-slider"
                    type="range"
                    min="5"
                    max="12"
                    value={settings.fontSize}
                    onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
                    className="win7-slider w-full"
                    aria-valuemin={5}
                    aria-valuemax={12}
                    aria-valuenow={settings.fontSize}
                  />
                </div>

                {/* Font */}
                <div>
                  <span className="win7-label" id="font-label">Font:</span>
                  <div className="win7-toggle-group" role="group" aria-labelledby="font-label">
                    {(['sans', 'serif', 'mono'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setSettings({ ...settings, fontFamily: f })}
                        className={`win7-toggle-btn capitalize ${settings.fontFamily === f ? 'active' : ''}`}
                        aria-pressed={settings.fontFamily === f}
                        aria-label={`${f} font`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Document Info */}
            <div className="win7-groupbox">
              <div className="win7-groupbox-title">Document Info</div>
              <div className="win7-groupbox-content text-[11px]">
                <div>Words: <strong>{metrics.wordCount.toLocaleString()}</strong></div>
                <div>Characters: <strong>{metrics.charCount.toLocaleString()}</strong></div>
              </div>
            </div>

            {/* Print Button */}
            <PrintButton
              disabled={!content}
              paperType={settings.paperType}
              orientation={settings.orientation}
            />
          </div>

          {/* Main Preview Area */}
          <div className="win7-main">
            <div className="win7-main-header">
              <span>Document Preview</span>
              <div className="flex items-center gap-3">
                <span className="font-normal text-gray-500">
                  {PAPER_SIZES[settings.paperType].displayName}
                </span>
                <div className="flex items-center gap-1" role="group" aria-label="Zoom controls">
                  <button
                    onClick={() => setZoom(Math.max(25, zoom - 25))}
                    className="text-gray-600 hover:text-gray-900 text-sm font-bold px-1"
                    aria-label="Zoom out"
                  >
                    −
                  </button>
                  {[50, 100, 150].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setZoom(preset)}
                      className={`text-[9px] px-1.5 py-0.5 rounded ${
                        zoom === preset
                          ? 'bg-blue-100 text-blue-700 font-semibold'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                      }`}
                      aria-label={`Zoom to ${preset}%`}
                    >
                      {preset}%
                    </button>
                  ))}
                  <button
                    onClick={() => setZoom(Math.min(200, zoom + 25))}
                    className="text-gray-600 hover:text-gray-900 text-sm font-bold px-1"
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            <div className="win7-preview-area">
              {content ? (
                <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center', transition: 'transform 0.2s' }}>
                  <CheatSheetPreview
                    sections={sections}
                    settings={settings}
                  />
                </div>
              ) : (
                <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center', transition: 'transform 0.2s' }}>
                  <div className={`paper-preview flex items-center justify-center ${settings.orientation === 'landscape' ? 'landscape' : ''}`} data-paper-type={settings.paperType}>
                    <div className="text-center text-gray-400">
                      <svg className="mx-auto mb-3" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14,2 14,8 20,8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10,9 9,9 8,9"/>
                      </svg>
                      <div className="text-sm">Enter or paste text to preview</div>
                      <div className="text-xs mt-1">Your cheat sheet will appear here</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="win7-statusbar">
          <span>Ready</span>
          <a
            href="https://x.com/MilanMuriithi1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-blue-500 transition-colors"
          >
            Made by @MilanMuriithi1
          </a>
        </div>
      </div>
    </div>
    </>
  );
}
