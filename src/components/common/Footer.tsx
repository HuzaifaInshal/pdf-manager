import React from 'react';
import { ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/60 light:border-slate-200 mt-20 py-8 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 light:text-slate-500">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-400" />
          <span>Client-side WebAssembly & Canvas engine (Handles up to 600+ page PDFs)</span>
        </div>

        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>All PDF files are parsed locally in browser memory</span>
        </div>
      </div>
    </footer>
  );
};
