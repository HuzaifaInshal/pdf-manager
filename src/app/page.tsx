'use client';

import React, { useState, useEffect } from 'react';
import { usePdfDocument } from '@/hooks/usePdfDocument';
import { usePdfThumbnails } from '@/hooks/usePdfThumbnails';
import { usePageSelection } from '@/hooks/usePageSelection';
import { usePdfExport } from '@/hooks/usePdfExport';

import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { ProgressBar } from '@/components/common/ProgressBar';
import { Dropzone } from '@/components/pdf/Dropzone';
import { FileMetaCard } from '@/components/pdf/FileMetaCard';
import { RangeSelector } from '@/components/pdf/RangeSelector';
import { SelectionToolbar } from '@/components/pdf/SelectionToolbar';
import { PageGrid } from '@/components/pdf/PageGrid';
import { PageZoomModal } from '@/components/pdf/PageZoomModal';

export default function Home() {
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [zoomModalPos, setZoomModalPos] = useState<number | null>(null);

  const toggleTheme = () => {
    const nextTheme = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    if (nextTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  };

  const { fileDetails, pdfJsDoc, isLoading, error, loadPdf, resetPdf } = usePdfDocument();

  const totalPages = fileDetails ? fileDetails.totalPages : 0;

  const { thumbnails, renderingIndices, requestThumbnails } = usePdfThumbnails(pdfJsDoc);

  const {
    pageOrder,
    selectedSet,
    finalExtractionIndices,
    rangeString,
    togglePage,
    selectAll,
    clearSelection,
    selectOdd,
    selectEven,
    invertSelection,
    applyRangeInput,
    movePage,
    deletePageFromList,
  } = usePageSelection(totalPages);

  const { exportProgress, exportPdf, resetExport } = usePdfExport();

  const handleStartExport = () => {
    if (!fileDetails) return;
    exportPdf(fileDetails.arrayBuffer, fileDetails.name, finalExtractionIndices);
  };

  const handleResetDocument = () => {
    resetPdf();
    resetExport();
    setZoomModalPos(null);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative bg-[#0b0f17] light:bg-[#f8fafc] text-slate-100 light:text-slate-900 transition-colors duration-300">
      {/* Background Ambient Decorative Lights */}
      <div className="ambient-glow w-[500px] h-[500px] top-10 left-1/2 -translate-x-1/2 bg-blue-600/15" />
      <div className="ambient-glow w-[400px] h-[400px] top-96 right-10 bg-indigo-600/15" />

      <div>
        <Header themeMode={themeMode} onToggleTheme={toggleTheme} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 relative z-10">
          {/* Main Title Section */}
          <div className="text-center space-y-3 max-w-3xl mx-auto pt-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 light:from-slate-900 light:to-slate-700 bg-clip-text text-transparent">
              Extract Specific Pages from Large PDFs
            </h1>
            <p className="text-sm sm:text-base text-slate-400 light:text-slate-600">
              Easily select, range filter, preview, and extract pages from documents with up to{' '}
              <strong className="text-slate-200 light:text-slate-800">600+ pages</strong>. 100% free and client-side.
            </p>
          </div>

          {/* Upload Dropzone or Document Workspace */}
          {!fileDetails ? (
            <Dropzone onFileSelected={loadPdf} isLoading={isLoading} error={error} />
          ) : (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Document Info Card */}
              <FileMetaCard fileDetails={fileDetails} onReset={handleResetDocument} />

              {/* Range Parser Controls */}
              <RangeSelector
                currentRangeString={rangeString}
                totalPages={totalPages}
                onApplyRange={applyRangeInput}
              />

              {/* Export Progress Status Bar (if active) */}
              <ProgressBar progress={exportProgress} onReset={resetExport} />

              {/* Selection Batch Controls & Export CTA Toolbar */}
              <SelectionToolbar
                selectedCount={finalExtractionIndices.length}
                totalCount={pageOrder.length}
                onSelectAll={selectAll}
                onClearAll={clearSelection}
                onSelectOdd={selectOdd}
                onSelectEven={selectEven}
                onInvert={invertSelection}
                onExport={handleStartExport}
                isExporting={exportProgress.status === 'preparing' || exportProgress.status === 'copying' || exportProgress.status === 'saving'}
              />

              {/* Virtualized Page Thumbnail Grid */}
              <PageGrid
                pageOrder={pageOrder}
                selectedSet={selectedSet}
                thumbnails={thumbnails}
                renderingIndices={renderingIndices}
                onRequestThumbnails={requestThumbnails}
                onTogglePage={togglePage}
                onOpenZoom={(origIdx) => {
                  const pos = pageOrder.indexOf(origIdx);
                  if (pos !== -1) setZoomModalPos(pos);
                }}
                onMovePage={movePage}
                onDeletePage={deletePageFromList}
              />
            </div>
          )}

          {/* Full Screen Page Zoom Modal */}
          <PageZoomModal
            isOpen={zoomModalPos !== null}
            pageOrder={pageOrder}
            currentPos={zoomModalPos ?? 0}
            pdfJsDoc={pdfJsDoc}
            selectedSet={selectedSet}
            onClose={() => setZoomModalPos(null)}
            onNavigate={(newPos) => setZoomModalPos(newPos)}
            onToggleSelect={togglePage}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}
