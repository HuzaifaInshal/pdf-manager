import React from 'react';
import { FileText, Layers, HardDrive, RefreshCw } from 'lucide-react';
import { PdfFileDetails } from '@/types/pdf';
import { formatFileSize } from '@/lib/pdf-utils';

interface FileMetaCardProps {
  fileDetails: PdfFileDetails;
  onReset: () => void;
}

export const FileMetaCard: React.FC<FileMetaCardProps> = ({ fileDetails, onReset }) => {
  return (
    <div className="w-full glass-panel rounded-2xl p-5 border border-slate-800 light:border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      {/* File Info */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
          <FileText className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-base font-bold text-white light:text-slate-900 truncate max-w-xs md:max-w-md">
            {fileDetails.name}
          </h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 light:text-slate-500">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <strong className="text-slate-200 light:text-slate-700">{fileDetails.totalPages}</strong> Pages
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
              {formatFileSize(fileDetails.size)}
            </span>
          </div>
        </div>
      </div>

      {/* Action to change file */}
      <button
        onClick={onReset}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 light:text-slate-600 hover:text-white light:hover:text-slate-900 bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 light:hover:bg-slate-200 border border-slate-700/60 light:border-slate-300 transition-colors"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Change PDF</span>
      </button>
    </div>
  );
};
