'use client';

import React from 'react';
import { FileText, ShieldCheck, Sparkles, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ themeMode, onToggleTheme }) => {
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 light:border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo & Brand Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <FileText className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 light:from-slate-900 light:to-slate-700 bg-clip-text text-transparent">
                PDF Manager
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Splitter
              </span>
            </div>
            <p className="text-xs text-slate-400 light:text-slate-500">Fast client-side page selector</p>
          </div>
        </div>

        {/* Security badge & Theme Toggle */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-emerald-400 light:text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Private (No server upload)</span>
          </div>

          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white light:hover:text-slate-900 hover:bg-slate-800/60 light:hover:bg-slate-100 transition-colors border border-slate-700/50 light:border-slate-300"
            title="Toggle theme mode"
            aria-label="Toggle theme"
          >
            {themeMode === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
};
