'use client';

import React from 'react';
import { CheckSquare, Square, RefreshCcw, Download, Sparkles } from 'lucide-react';

interface SelectionToolbarProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onClearAll: () => void;
  onSelectOdd: () => void;
  onSelectEven: () => void;
  onInvert: () => void;
  onExport: () => void;
  isExporting: boolean;
}

export const SelectionToolbar: React.FC<SelectionToolbarProps> = ({
  selectedCount,
  totalCount,
  onSelectAll,
  onClearAll,
  onSelectOdd,
  onSelectEven,
  onInvert,
  onExport,
  isExporting,
}) => {
  return (
    <div className="sticky top-18 z-30 w-full glass-panel rounded-2xl p-4 border border-slate-800/80 light:border-slate-200 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Batch Select Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onSelectAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-xs font-medium text-slate-200 light:text-slate-700 transition-colors border border-slate-700/60 light:border-slate-300"
        >
          <CheckSquare className="w-3.5 h-3.5 text-blue-400" />
          <span>Select All</span>
        </button>

        <button
          onClick={onClearAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-xs font-medium text-slate-200 light:text-slate-700 transition-colors border border-slate-700/60 light:border-slate-300"
        >
          <Square className="w-3.5 h-3.5 text-slate-400" />
          <span>Deselect All</span>
        </button>

        <button
          onClick={onSelectOdd}
          className="px-3 py-1.5 rounded-xl bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-xs font-medium text-slate-200 light:text-slate-700 transition-colors border border-slate-700/60 light:border-slate-300"
        >
          Odds
        </button>

        <button
          onClick={onSelectEven}
          className="px-3 py-1.5 rounded-xl bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-xs font-medium text-slate-200 light:text-slate-700 transition-colors border border-slate-700/60 light:border-slate-300"
        >
          Evens
        </button>

        <button
          onClick={onInvert}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-xs font-medium text-slate-200 light:text-slate-700 transition-colors border border-slate-700/60 light:border-slate-300"
        >
          <RefreshCcw className="w-3.5 h-3.5 text-indigo-400" />
          <span>Invert</span>
        </button>
      </div>

      {/* Right Side Stats & Export Button */}
      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Selected:</span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold font-mono">
            {selectedCount} / {totalCount} Pages
          </span>
        </div>

        <button
          onClick={onExport}
          disabled={selectedCount === 0 || isExporting}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg ${
            selectedCount > 0 && !isExporting
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30 scale-102 cursor-pointer'
              : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Export {selectedCount} Pages to PDF</span>
        </button>
      </div>
    </div>
  );
};
