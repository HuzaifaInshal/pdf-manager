'use client';

import React, { useState } from 'react';
import { usePdfDocument } from '@/hooks/usePdfDocument';
import { usePdfThumbnails } from '@/hooks/usePdfThumbnails';
import { usePageSelection } from '@/hooks/usePageSelection';
import { usePdfExport } from '@/hooks/usePdfExport';

import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { ProgressBar } from '@/components/common/ProgressBar';
import { Dropzone } from '@/components/pdf/Dropzone';
import { MultiFileMetaCard } from '@/components/pdf/MultiFileMetaCard';
import { PasswordModal } from '@/components/pdf/PasswordModal';
import { PasswordEncryptCard } from '@/components/pdf/PasswordEncryptCard';
import { RangeSelector } from '@/components/pdf/RangeSelector';
import { SelectionToolbar } from '@/components/pdf/SelectionToolbar';
import { PageGrid } from '@/components/pdf/PageGrid';
import { PageZoomModal } from '@/components/pdf/PageZoomModal';
import { ExportSettings, PdfPageItem } from '@/types/pdf';

export default function Home() {
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [zoomModalPos, setZoomModalPos] = useState<number | null>(null);

  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    enableEncryption: false,
    userPassword: '',
  });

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

  const {
    fileList,
    pdfJsDocMap,
    isLoading,
    error,
    passwordPromptState,
    loadPdf,
    removePdfFile,
    resetAllPdfs,
    cancelPasswordPrompt,
  } = usePdfDocument();

  const { thumbnails, renderingIds, requestThumbnailsForItems } = usePdfThumbnails(
    pdfJsDocMap,
    []
  );

  const {
    pageItems,
    selectedIds,
    finalExtractionSpecs,
    rangeString,
    togglePageItem,
    selectAll,
    clearSelection,
    selectOdd,
    selectEven,
    invertSelection,
    applyRangeInput,
    movePage,
    deletePageItem,
  } = usePageSelection(fileList);

  const { exportProgress, exportPdf, resetExport } = usePdfExport();

  const handleStartExport = () => {
    if (fileList.length === 0) return;
    const isMulti = fileList.length > 1;
    const originalName = fileList[0].name;

    exportPdf(finalExtractionSpecs, originalName, isMulti, exportSettings);
  };

  const handleResetWorkspace = () => {
    resetAllPdfs();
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
              PDF Manager, Splitter & Merger
            </h1>
            <p className="text-sm sm:text-base text-slate-400 light:text-slate-600">
              Select, merge multiple PDFs, reorder pages, and password protect your files with up to{' '}
              <strong className="text-slate-200 light:text-slate-800">600+ pages</strong>. 100% free and client-side.
            </p>
          </div>

          {/* Initial Upload Dropzone or Active Workspace */}
          {fileList.length === 0 ? (
            <Dropzone onFileSelected={(file) => loadPdf(file)} isLoading={isLoading} error={error} />
          ) : (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Document Manager Card */}
              <MultiFileMetaCard
                fileList={fileList}
                onAddFiles={(file) => loadPdf(file)}
                onRemoveFile={removePdfFile}
                onResetAll={handleResetWorkspace}
              />

              {/* Range Selector & Encryption Settings in 2 columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <RangeSelector
                  currentRangeString={rangeString}
                  totalPages={pageItems.length}
                  onApplyRange={applyRangeInput}
                />

                <PasswordEncryptCard
                  settings={exportSettings}
                  onChangeSettings={setExportSettings}
                />
              </div>

              {/* Export Progress Status Bar (if active) */}
              <ProgressBar progress={exportProgress} onReset={resetExport} />

              {/* Selection Batch Controls & Export CTA Toolbar */}
              <SelectionToolbar
                selectedCount={finalExtractionSpecs.length}
                totalCount={pageItems.length}
                onSelectAll={selectAll}
                onClearAll={clearSelection}
                onSelectOdd={selectOdd}
                onSelectEven={selectEven}
                onInvert={invertSelection}
                onExport={handleStartExport}
                isExporting={
                  exportProgress.status === 'preparing' ||
                  exportProgress.status === 'copying' ||
                  exportProgress.status === 'saving'
                }
              />

              {/* Virtualized Page Thumbnail Grid */}
              <PageGrid
                pageItems={pageItems}
                selectedIds={selectedIds}
                thumbnails={thumbnails}
                renderingIds={renderingIds}
                onRequestThumbnails={requestThumbnailsForItems}
                onTogglePageItem={togglePageItem}
                onOpenZoom={(item) => {
                  const pos = pageItems.findIndex((p) => p.id === item.id);
                  if (pos !== -1) setZoomModalPos(pos);
                }}
                onMovePage={movePage}
                onDeletePageItem={deletePageItem}
              />
            </div>
          )}

          {/* Password Decryption Modal */}
          <PasswordModal
            promptState={passwordPromptState}
            onSubmitPassword={(file, pwd) => loadPdf(file, pwd)}
            onCancel={cancelPasswordPrompt}
          />

          {/* Full Screen Page Zoom Modal */}
          <PageZoomModal
            isOpen={zoomModalPos !== null}
            pageItems={pageItems}
            currentPos={zoomModalPos ?? 0}
            pdfJsDocMap={pdfJsDocMap}
            selectedIds={selectedIds}
            onClose={() => setZoomModalPos(null)}
            onNavigate={(newPos) => setZoomModalPos(newPos)}
            onToggleSelect={togglePageItem}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}
