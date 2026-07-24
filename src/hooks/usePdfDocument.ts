import { useState, useCallback } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { getPdfJsDocument } from '@/lib/pdfjs-worker-config';
import { PdfFileDetails } from '@/types/pdf';

export function usePdfDocument() {
  const [fileDetails, setFileDetails] = useState<PdfFileDetails | null>(null);
  const [pdfJsDoc, setPdfJsDoc] = useState<PDFDocumentProxy | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadPdf = useCallback(async (file: File) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file (.pdf)');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const docProxy = await getPdfJsDocument(arrayBuffer);

      setPdfJsDoc(docProxy);
      setFileDetails({
        name: file.name,
        size: file.size,
        totalPages: docProxy.numPages,
        arrayBuffer: arrayBuffer,
        lastModified: file.lastModified,
      });
    } catch (err: unknown) {
      console.error('Error loading PDF:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to load PDF file';
      setError(errMsg);
      setFileDetails(null);
      setPdfJsDoc(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetPdf = useCallback(() => {
    if (pdfJsDoc) {
      pdfJsDoc.destroy();
    }
    setFileDetails(null);
    setPdfJsDoc(null);
    setError(null);
    setIsLoading(false);
  }, [pdfJsDoc]);

  return {
    fileDetails,
    pdfJsDoc,
    isLoading,
    error,
    loadPdf,
    resetPdf,
  };
}
