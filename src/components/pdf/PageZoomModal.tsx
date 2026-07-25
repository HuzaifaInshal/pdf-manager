'use client';

import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Check, Loader2 } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { renderPageThumbnail } from '@/lib/pdfjs-worker-config';
import { PdfPageItem } from '@/types/pdf';

interface PageZoomModalProps {
  isOpen: boolean;
  pageItems: PdfPageItem[];
  currentPos: number; // 0-based index in pageItems
  pdfJsDocMap: Record<string, PDFDocumentProxy>;
  selectedIds: Set<string>;
  onClose: () => void;
  onNavigate: (newPos: number) => void;
  onToggleSelect: (pageId: string) => void;
}

export const PageZoomModal: React.FC<PageZoomModalProps> = ({
  isOpen,
  pageItems,
  currentPos,
  pdfJsDocMap,
  selectedIds,
  onClose,
  onNavigate,
  onToggleSelect,
}) => {
  const [highResUrl, setHighResUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const currentItem = pageItems[currentPos];
  const isSelected = currentItem ? selectedIds.has(currentItem.id) : false;

  useEffect(() => {
    if (!isOpen || !currentItem) return;

    const docProxy = pdfJsDocMap[currentItem.fileId];
    if (!docProxy) return;

    let isMounted = true;
    setIsLoading(true);
    setHighResUrl(null);

    renderPageThumbnail(docProxy, currentItem.originalPageIndex, 900)
      .then((url) => {
        if (isMounted) {
          setHighResUrl(url);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error rendering high-res page modal:', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, currentItem, pdfJsDocMap]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && currentPos > 0) {
        onNavigate(currentPos - 1);
      } else if (e.key === 'ArrowRight' && currentPos < pageItems.length - 1) {
        onNavigate(currentPos + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentPos, pageItems.length, onClose, onNavigate]);

  if (!isOpen || !currentItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] glass-panel border border-slate-700/80 light:border-slate-300 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        {/* Modal Header */}
        <div className="p-4 px-6 flex items-center justify-between border-b border-slate-800/80 light:border-slate-200 bg-slate-900/60 light:bg-slate-100">
          <div className="flex items-center gap-4">
            <h3 className="text-base font-bold text-white light:text-slate-900">
              Page {currentPos + 1} of {pageItems.length}
            </h3>
            <button
              onClick={() => onToggleSelect(currentItem.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isSelected ? 'Selected' : 'Select Page'}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Page Preview Center */}
        <div className="relative flex-1 p-6 flex items-center justify-center overflow-auto bg-slate-950/90 light:bg-slate-200 min-h-[400px]">
          {/* Previous Page Button */}
          {currentPos > 0 && (
            <button
              onClick={() => onNavigate(currentPos - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-slate-900/80 hover:bg-blue-600 text-white shadow-xl transition-all z-10"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* High-res Image Preview */}
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
              <span className="text-sm">Rendering high resolution page...</span>
            </div>
          ) : highResUrl ? (
            /* eslint-disable-next-html-element-content */
            <img
              src={highResUrl}
              alt={`Page ${currentPos + 1}`}
              className="max-h-[70vh] w-auto object-contain rounded-lg shadow-2xl border border-slate-800/50"
            />
          ) : null}

          {/* Next Page Button */}
          {currentPos < pageItems.length - 1 && (
            <button
              onClick={() => onNavigate(currentPos + 1)}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-slate-900/80 hover:bg-blue-600 text-white shadow-xl transition-all z-10"
              aria-label="Next Page"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
