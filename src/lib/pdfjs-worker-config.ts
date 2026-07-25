// Dynamic loader for pdfjs-dist on client side only
let pdfjsLibModule: typeof import('pdfjs-dist') | null = null;
let isWorkerConfigured = false;

async function getPdfJsLib() {
  if (typeof window === 'undefined') {
    throw new Error('PDF.js can only be loaded in browser environment');
  }

  if (!pdfjsLibModule) {
    pdfjsLibModule = await import('pdfjs-dist');
  }

  if (!isWorkerConfigured && pdfjsLibModule) {
    try {
      const version = pdfjsLibModule.version || '4.10.38';
      pdfjsLibModule.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.mjs`;
      isWorkerConfigured = true;
    } catch (err) {
      console.error('Failed to initialize pdf.js worker:', err);
    }
  }

  return pdfjsLibModule;
}

export async function initPdfWorker() {
  await getPdfJsLib();
}

/**
 * Load PDF.js document representation from ArrayBuffer (supports optional password)
 */
export async function getPdfJsDocument(arrayBuffer: ArrayBuffer, password?: string) {
  const pdfjs = await getPdfJsLib();
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(arrayBuffer.slice(0)),
    cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version || '4.10.38'}/cmaps/`,
    cMapPacked: true,
    password: password || undefined,
  });

  return await loadingTask.promise;
}

/**
 * Render a single page to a JPEG Data URL with specified scale/resolution.
 */
export async function renderPageThumbnail(
  pdfJsDoc: import('pdfjs-dist').PDFDocumentProxy,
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
    canvas: canvas,
  };

  await page.render(renderContext).promise;

  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

  // Clean up canvas references
  canvas.width = 0;
  canvas.height = 0;

  return dataUrl;
}
