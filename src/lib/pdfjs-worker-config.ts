import * as pdfjsLib from 'pdfjs-dist';

// Ensure worker is configured on client side
let isWorkerConfigured = false;

export function initPdfWorker() {
  if (typeof window === 'undefined' || isWorkerConfigured) return;

  try {
    // Set standard CDN worker URL matching the pdfjs-dist version
    const version = pdfjsLib.version || '4.10.38';
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.mjs`;
    isWorkerConfigured = true;
  } catch (err) {
    console.error('Failed to initialize pdf.js worker:', err);
  }
}

/**
 * Load PDF.js document representation from ArrayBuffer
 */
export async function getPdfJsDocument(arrayBuffer: ArrayBuffer) {
  initPdfWorker();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer.slice(0)),
    cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/cmaps/`,
    cMapPacked: true,
  });

  return await loadingTask.promise;
}

/**
 * Render a single page to a JPEG Data URL with specified scale/resolution.
 * Memory efficient with automatic canvas cleanup.
 */
export async function renderPageThumbnail(
  pdfJsDoc: pdfjsLib.PDFDocumentProxy,
  pageIndex: number, // 0-based
  maxWidth: number = 260
): Promise<string> {
  const pageNumber = pageIndex + 1;
  const page = await pdfJsDoc.getPage(pageNumber);

  const initialViewport = page.getViewport({ scale: 1.0 });
  const scale = maxWidth / initialViewport.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    throw new Error('Failed to get 2D canvas context');
  }

  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  // White background
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: context,
    viewport: viewport,
  };

  await page.render(renderContext).promise;

  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

  // Clean up canvas references
  canvas.width = 0;
  canvas.height = 0;

  return dataUrl;
}
