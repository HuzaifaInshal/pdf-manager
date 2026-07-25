import { useState, useCallback, useRef, useEffect } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { renderPageThumbnail } from '@/lib/pdfjs-worker-config';
import { PdfPageItem } from '@/types/pdf';

export function usePdfThumbnails(
  pdfJsDocMap: Record<string, PDFDocumentProxy>,
  pageItems: PdfPageItem[]
) {
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [renderingIds, setRenderingIds] = useState<Set<string>>(new Set());

  const cacheRef = useRef<Record<string, string>>({});
  const renderQueueRef = useRef<PdfPageItem[]>([]);
  const isProcessingQueueRef = useRef<boolean>(false);

  // Sync cache with pageItems list
  useEffect(() => {
    // Keep items in cache that still exist
    const validIds = new Set(pageItems.map((p) => p.id));
    const updatedCache: Record<string, string> = {};
    for (const [id, url] of Object.entries(cacheRef.current)) {
      if (validIds.has(id)) {
        updatedCache[id] = url;
      }
    }
    cacheRef.current = updatedCache;
    setThumbnails(updatedCache);
  }, [pageItems]);

  const processQueue = useCallback(async () => {
    if (isProcessingQueueRef.current || renderQueueRef.current.length === 0) {
      return;
    }

    isProcessingQueueRef.current = true;

    while (renderQueueRef.current.length > 0) {
      const item = renderQueueRef.current.shift();
      if (!item || cacheRef.current[item.id]) continue;

      const docProxy = pdfJsDocMap[item.fileId];
      if (!docProxy) continue;

      setRenderingIds((prev) => new Set(prev).add(item.id));

      try {
        const dataUrl = await renderPageThumbnail(docProxy, item.originalPageIndex, 240);
        cacheRef.current[item.id] = dataUrl;

        setThumbnails((prev) => ({
          ...prev,
          [item.id]: dataUrl,
        }));
      } catch (err) {
        console.error(`Failed to render thumbnail for page item ${item.id}:`, err);
      } finally {
        setRenderingIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
      }
    }

    isProcessingQueueRef.current = false;
  }, [pdfJsDocMap]);

  const requestThumbnailsForItems = useCallback(
    (requestedItems: PdfPageItem[]) => {
      const unrendered = requestedItems.filter(
        (item) => !cacheRef.current[item.id] && !renderQueueRef.current.some((q) => q.id === item.id)
      );

      if (unrendered.length > 0) {
        renderQueueRef.current.push(...unrendered);
        processQueue();
      }
    },
    [processQueue]
  );

  return {
    thumbnails,
    renderingIds,
    requestThumbnailsForItems,
  };
}
