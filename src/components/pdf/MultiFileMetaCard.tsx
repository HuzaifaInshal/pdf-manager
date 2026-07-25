'use client';

import React, { useRef } from 'react';
import { FileText, Layers, Plus, Trash2, Lock, HardDrive, RefreshCw } from 'lucide-react';
import { PdfFileDetails } from '@/types/pdf';
import { formatFileSize } from '@/lib/pdf-utils';

interface MultiFileMetaCardProps {
  fileList: PdfFileDetails[];
  onAddFiles: (file: File) => void;
  onRemoveFile: (fileId: string) => void;
  onResetAll: () => void;
}

export const MultiFileMetaCard: React.FC<MultiFileMetaCardProps> = ({
  fileList,
  onAddFiles,
  onRemoveFile,
  onResetAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalCombinedPages = fileList.reduce((sum, f) => sum + f.totalPages, 0);
  const totalCombinedSize = fileList.reduce((sum, f) => sum + f.size, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach((file) => onAddFiles(file));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-5 border border-slate-800 light:border-slate-200 space-y-4">
      {/* Top Header Summary */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80 light:border-slate-200">
        <div>
          <h3 className="text-base font-bold text-white light:text-slate-900 flex items-center gap-2">
            <span>Uploaded PDF Documents</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono">
              {fileList.length} File{fileList.length > 1 ? 's' : ''}
            </span>
          </h3>
          <p className="text-xs text-slate-400 light:text-slate-500 mt-0.5">
            Total {totalCombinedPages} pages • {formatFileSize(totalCombinedSize)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add More PDFs</span>
          </button>

          <button
            onClick={onResetAll}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 light:hover:bg-slate-200 transition-colors border border-slate-700/60 light:border-slate-300"
            title="Clear all documents"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* File List Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {fileList.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 light:bg-slate-100 border border-slate-800 light:border-slate-200"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-semibold text-white light:text-slate-900 truncate">
                    {file.name}
                  </h4>
                  {file.isEncrypted && (
                    <span title="Decrypted Document">
                      <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 light:text-slate-500 mt-0.5">
                  <span>{file.totalPages} pages</span>
                  <span>•</span>
                  <span>{formatFileSize(file.size)}</span>
                </div>
              </div>
            </div>

            {fileList.length > 1 && (
              <button
                onClick={() => onRemoveFile(file.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-2 shrink-0"
                title="Remove file from workspace"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
