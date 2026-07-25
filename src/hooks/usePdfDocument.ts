import { useState, useCallback } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { getPdfJsDocument } from '@/lib/pdfjs-worker-config';
import { PdfFileDetails, PasswordPromptState } from '@/types/pdf';

export function usePdfDocument() {
  const [fileList, setFileList] = useState<PdfFileDetails[]>([]);
  const [pdfJsDocMap, setPdfJsDocMap] = useState<Record<string, PDFDocumentProxy>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [passwordPromptState, setPasswordPromptState] = useState<PasswordPromptState>({
    isOpen: false,
    file: null,
    fileId: null,
    error: null,
  });

  const loadPdf = useCallback(
    async (file: File, providedPassword?: string) => {
      if (!file || file.type !== 'application/pdf') {
        setError('Please upload a valid PDF file (.pdf)');
        return;
      }

      setIsLoading(true);
      setError(null);

      const fileId = `${file.name}-${file.size}-${file.lastModified}`;

      try {
        const arrayBuffer = await file.arrayBuffer();
        const docProxy = await getPdfJsDocument(arrayBuffer, providedPassword);

        // Success! Document opened and decrypted if protected
        setPdfJsDocMap((prev) => ({
          ...prev,
          [fileId]: docProxy,
        }));

        setFileList((prev) => {
          const exists = prev.some((f) => f.id === fileId);
          if (exists) return prev;
          return [
            ...prev,
            {
              id: fileId,
              name: file.name,
              size: file.size,
              totalPages: docProxy.numPages,
              arrayBuffer: arrayBuffer,
              lastModified: file.lastModified,
              isEncrypted: Boolean(providedPassword),
              password: providedPassword,
            },
          ];
        });

        // Close password modal if open
        setPasswordPromptState({
          isOpen: false,
          file: null,
          fileId: null,
          error: null,
        });
      } catch (err: unknown) {
        console.error('Error loading PDF:', err);
        const errMsg = err instanceof Error ? err.message : String(err);
        const isPasswordRequired =
          errMsg.toLowerCase().includes('password') ||
          errMsg.toLowerCase().includes('encrypted') ||
          (err as { name?: string }).name === 'PasswordException';

        if (isPasswordRequired) {
          setPasswordPromptState({
            isOpen: true,
            file,
            fileId,
            error: providedPassword ? 'Incorrect password. Please try again.' : null,
          });
        } else {
          setError(errMsg || 'Failed to load PDF file');
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const cancelPasswordPrompt = useCallback(() => {
    setPasswordPromptState({
      isOpen: false,
      file: null,
      fileId: null,
      error: null,
    });
  }, []);

  const removePdfFile = useCallback(
    (fileId: string) => {
      setFileList((prev) => prev.filter((f) => f.id !== fileId));
      setPdfJsDocMap((prev) => {
        const next = { ...prev };
        if (next[fileId]) {
          next[fileId].cleanup();
          delete next[fileId];
        }
        return next;
      });
    },
    []
  );

  const resetAllPdfs = useCallback(() => {
    Object.values(pdfJsDocMap).forEach((doc) => doc.cleanup());
    setFileList([]);
    setPdfJsDocMap({});
    setError(null);
    setIsLoading(false);
    setPasswordPromptState({
      isOpen: false,
      file: null,
      fileId: null,
      error: null,
    });
  }, [pdfJsDocMap]);

  return {
    fileList,
    pdfJsDocMap,
    isLoading,
    error,
    passwordPromptState,
    loadPdf,
    removePdfFile,
    resetAllPdfs,
    cancelPasswordPrompt,
  };
}
