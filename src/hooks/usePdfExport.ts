import { useState, useCallback } from 'react';
import { extractAndMergePdfPages, downloadBlob, generateOutputFileName } from '@/lib/pdf-utils';
import { ExportProgress, PageSourceSpec, ExportSettings } from '@/types/pdf';
import confetti from 'canvas-confetti';

export function usePdfExport() {
  const [exportProgress, setExportProgress] = useState<ExportProgress>({
    status: 'idle',
    progress: 0,
  });

  const exportPdf = useCallback(
    async (
      pageSpecs: PageSourceSpec[],
      originalName: string,
      isMulti: boolean,
      settings?: ExportSettings
    ) => {
      if (!pageSpecs || pageSpecs.length === 0) {
        setExportProgress({
          status: 'error',
          progress: 0,
          error: 'No pages selected for export.',
        });
        return;
      }

      setExportProgress({
        status: 'preparing',
        progress: 5,
        message: 'Initializing client-side PDF engine...',
      });

      try {
        const outputBlob = await extractAndMergePdfPages(
          pageSpecs,
          settings,
          (progress, message) => {
            setExportProgress({
              status: progress < 100 ? 'copying' : 'saving',
              progress,
              message,
            });
          }
        );

        const fileName = generateOutputFileName(originalName, pageSpecs.length, isMulti);
        downloadBlob(outputBlob, fileName);

        setExportProgress({
          status: 'completed',
          progress: 100,
          message: 'Download started automatically!',
        });

        // Trigger celebratory confetti effect
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err: unknown) {
        console.error('Failed to export PDF:', err);
        const errorMsg = err instanceof Error ? err.message : 'An error occurred during PDF generation.';
        setExportProgress({
          status: 'error',
          progress: 0,
          error: errorMsg,
        });
      }
    },
    []
  );

  const resetExport = useCallback(() => {
    setExportProgress({ status: 'idle', progress: 0 });
  }, []);

  return {
    exportProgress,
    exportPdf,
    resetExport,
  };
}
