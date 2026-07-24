'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, AlertCircle, Loader2, Sparkles } from 'lucide-react';

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
  error: string | null;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelected, isLoading, error }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onFileSelected(files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelected(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto my-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && inputRef.current?.click()}
        className={`relative group cursor-pointer overflow-hidden rounded-3xl p-10 md:p-14 text-center transition-all duration-300 glass-panel border-2 border-dashed ${
          isDragOver
            ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
            : 'border-slate-700/80 light:border-slate-300 hover:border-blue-500/60 light:hover:border-blue-500/60 hover:bg-slate-900/40 light:hover:bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleChange}
        />

        {/* Ambient background accent */}
        <div className="ambient-glow w-64 h-64 -top-20 -left-20 bg-blue-600/30" />
        <div className="ambient-glow w-64 h-64 -bottom-20 -right-20 bg-indigo-600/30" />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
          <div
            className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 ${
              isDragOver
                ? 'bg-blue-500 text-white scale-110 shadow-xl shadow-blue-500/30'
                : 'bg-slate-800/80 light:bg-slate-100 text-blue-400 group-hover:scale-105 group-hover:bg-blue-500/10'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-10 h-10 animate-spin text-blue-400" />
            ) : (
              <UploadCloud className="w-10 h-10" />
            )}
          </div>

          <div>
            <h3 className="text-xl md:text-2xl font-bold text-white light:text-slate-900 tracking-tight">
              {isLoading ? 'Parsing PDF File...' : 'Drop your PDF here, or click to browse'}
            </h3>
            <p className="text-sm text-slate-400 light:text-slate-500 mt-2 max-w-md mx-auto">
              Supports large documents up to <strong className="text-slate-200 light:text-slate-700">600+ pages</strong>. All processing stays strictly inside your browser.
            </p>
          </div>

          {!isLoading && (
            <div className="pt-2 flex items-center gap-2">
              <span className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/25 transition-all">
                Select PDF File
              </span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
