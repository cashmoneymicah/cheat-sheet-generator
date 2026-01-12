// Lazy-loaded PDF.js instance
let pdfjsLib: any = null;

export async function getPdfJs(): Promise<any> {
  if (pdfjsLib) return pdfjsLib;

  if (typeof window === 'undefined') {
    throw new Error('PDF.js can only be used in browser environment');
  }

  // Dynamic import to avoid SSR issues
  // @ts-ignore - legacy build path doesn't have type declarations
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf');
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
  pdfjsLib = pdfjs;
  return pdfjs;
}
