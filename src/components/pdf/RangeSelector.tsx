'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Sparkles } from 'lucide-react';

interface RangeSelectorProps {
  currentRangeString: string;
  totalPages: number;
  onApplyRange: (inputString: string) => void;
}

export const RangeSelector: React.FC<RangeSelectorProps> = ({
  currentRangeString,
  totalPages,
  onApplyRange,
}) => {
  const [inputValue, setInputValue] = useState(currentRangeString);

  useEffect(() => {
    setInputValue(currentRangeString);
  }, [currentRangeString]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyRange(inputValue);
  };

  const handleQuickPreset = (preset: string) => {
    setInputValue(preset);
    onApplyRange(preset);
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-4 border border-slate-800 light:border-slate-200">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold shrink-0">
          <Sliders className="w-4 h-4 text-blue-400" />
          <span>Page Range Input:</span>
        </div>

        <div className="relative flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`e.g. 1-10, 15, 20-${Math.min(50, totalPages)}`}
            className="w-full bg-slate-900/80 light:bg-white text-white light:text-slate-900 text-sm px-3.5 py-2 rounded-xl border border-slate-700/80 light:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shrink-0 shadow-md shadow-blue-600/20"
        >
          Apply Selection
        </button>
      </form>

      {/* Quick Preset Badges */}
      <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-400">
        <span className="flex items-center gap-1 font-medium">
          <Sparkles className="w-3 h-3 text-amber-400" /> Quick presets:
        </span>
        <button
          onClick={() => handleQuickPreset(`1-${Math.min(10, totalPages)}`)}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-slate-300 light:text-slate-700 transition-colors"
        >
          First {Math.min(10, totalPages)}
        </button>
        <button
          onClick={() => handleQuickPreset('odd')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-slate-300 light:text-slate-700 transition-colors"
        >
          Odd Pages
        </button>
        <button
          onClick={() => handleQuickPreset('even')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-slate-300 light:text-slate-700 transition-colors"
        >
          Even Pages
        </button>
        <button
          onClick={() => handleQuickPreset('all')}
          className="px-2.5 py-1 rounded-lg bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700/80 text-slate-300 light:text-slate-700 transition-colors"
        >
          All {totalPages} Pages
        </button>
      </div>
    </div>
  );
};
