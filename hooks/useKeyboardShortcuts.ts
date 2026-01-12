'use client';

import { useEffect, useCallback } from 'react';

interface ShortcutHandlers {
  onPrint?: () => void;
  onClear?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Check for Ctrl/Cmd key
    const isModifier = event.ctrlKey || event.metaKey;

    if (!isModifier) return;

    switch (event.key.toLowerCase()) {
      case 'p':
        // Ctrl/Cmd + P: Print
        if (handlers.onPrint) {
          event.preventDefault();
          handlers.onPrint();
        }
        break;

      case 'backspace':
      case 'delete':
        // Ctrl/Cmd + Backspace: Clear
        if (handlers.onClear) {
          event.preventDefault();
          handlers.onClear();
        }
        break;

      case '=':
      case '+':
        // Ctrl/Cmd + Plus: Zoom in
        if (handlers.onZoomIn) {
          event.preventDefault();
          handlers.onZoomIn();
        }
        break;

      case '-':
        // Ctrl/Cmd + Minus: Zoom out
        if (handlers.onZoomOut) {
          event.preventDefault();
          handlers.onZoomOut();
        }
        break;

      case '0':
        // Ctrl/Cmd + 0: Reset zoom
        if (handlers.onZoomReset) {
          event.preventDefault();
          handlers.onZoomReset();
        }
        break;
    }
  }, [handlers]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
