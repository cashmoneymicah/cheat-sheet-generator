'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#a8d4f5] to-[#d4e8f7] p-4">
      <div className="win7-window max-w-md w-full">
        <div className="win7-titlebar">
          <svg className="win7-titlebar-icon" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="#d44" />
            <path d="M5 5l6 6M11 5l-6 6" stroke="white" strokeWidth="1.5" />
          </svg>
          <span className="win7-titlebar-text">Error</span>
        </div>
        <div className="p-6 bg-[#f0f0f0]">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Something went wrong
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            The application encountered an unexpected error. Please try again.
          </p>
          {error.message && (
            <p className="text-xs text-gray-500 bg-white p-2 rounded border mb-4 font-mono">
              {error.message}
            </p>
          )}
          <button
            onClick={reset}
            className="win7-button win7-button-primary w-full py-2"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
