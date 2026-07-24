import { useState, useCallback, useRef, useEffect } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { renderPageThumbnail } from '@/lib/pdfjs-worker-config';

export function usePdfThumbnails(pdfJsDoc: PDFDocumentProxy | null) {
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  const [renderingIndices, setRenderingIndices] = useState<Set<number>>(new Set());
  
  // Cache ref to retain thumbnails across re-renders
  const cacheRef = useRef<Record<number, string>>({});
  const renderQueueRef = useRef<number[]>([]);
  const isProcessingQueueRef = useRef<boolean>(false);

  // Clear cache when document changes
  useEffect(() => {
    cacheRef.current = {};
    setThumbnails({});
    setRenderingIndices(new Set());
    renderQueueRef.current = [];
    isProcessingQueueRef.current = false;
  }, [pdfJsDoc]);

  const processQueue = useCallback(async () => {
    if (!pdfJsDoc || isProcessingQueueRef.current || renderQueueRef.current.length === 0) {
      return;
    }

    isProcessingQueueRef.current = true;

    while (renderQueueRef.current.length > 0) {
      const pageIndex = renderQueueRef.current.shift();
      if (pageIndex === undefined || cacheRef.current[pageIndex]) continue;

      setRenderingIndices((prev) => new Set(prev).add(pageIndex));

      try {
        const dataUrl = await renderPageThumbnail(pdfJsDoc, pageIndex, 240);
        cacheRef.current[pageIndex] = dataUrl;

        setThumbnails((prev) => ({
          ...prev,
          [pageIndex]: dataUrl,
        }));
      } catch (err) {
        console.error(`Failed to render thumbnail for page ${pageIndex + 1}:`, err);
      } finally {
        setRenderingIndices((prev) => {
          const next = new Set(prev);
          next.delete(pageIndex);
          return next;
        });
      }
    }

    isProcessingQueueRef.current = false;
  }, [pdfJsDoc]);

  /**
   * Request thumbnails for a range or array of page indices (e.g. visible window in scroll view)
   */
  const requestThumbnails = useCallback(
    (indices: number[]) => {
      if (!pdfJsDoc) return;

      const unrendered = indices.filter(
        (idx) => !cacheRef.current[idx] && !renderQueueRef.current.includes(idx)
      );

      if (unrendered.length > 0) {
        renderQueueRef.current.push(...unrendered);
        processQueue();
      }
    },
    [pdfJsDoc, processQueue]
  );

  return {
    thumbnails,
    renderingIndices,
    requestThumbnails,
  };
}
