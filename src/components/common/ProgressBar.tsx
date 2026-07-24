import React from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ExportProgress } from '@/types/pdf';

interface ProgressBarProps {
  progress: ExportProgress;
  onReset?: () => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, onReset }) => {
  if (progress.status === 'idle') return null;

  const isCompleted = progress.status === 'completed';
  const isError = progress.status === 'error';

  return (
    <div className="w-full glass-panel p-6 rounded-2xl border border-slate-800 light:border-slate-200 shadow-2xl space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isCompleted ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          ) : isError ? (
            <AlertCircle className="w-6 h-6 text-rose-400" />
          ) : (
            <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
          )}

          <div>
            <h4 className="text-sm font-semibold text-white light:text-slate-900">
              {isCompleted ? 'PDF Ready!' : isError ? 'Export Error' : 'Generating PDF...'}
            </h4>
            <p className="text-xs text-slate-400 light:text-slate-500">
              {progress.message || progress.error || 'Processing pages...'}
            </p>
          </div>
        </div>

        <span className="text-sm font-bold text-blue-400 font-mono">{progress.progress}%</span>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full h-2.5 bg-slate-800 light:bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            isError
              ? 'bg-rose-500'
              : isCompleted
              ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50'
              : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 animate-pulse'
          }`}
          style={{ width: `${Math.max(5, progress.progress)}%` }}
        />
      </div>

      {isCompleted && onReset && (
        <div className="pt-2 flex justify-end">
          <button
            onClick={onReset}
            className="text-xs text-slate-400 hover:text-white underline transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
