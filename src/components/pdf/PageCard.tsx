'use client';

import React from 'react';
import { Check, ZoomIn, Trash2, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

interface PageCardProps {
  originalIndex: number; // 0-based original index
  displayPosition: number; // 1-based display position in list
  selected: boolean;
  thumbnailUrl?: string;
  isRendering?: boolean;
  onToggleSelect: () => void;
  onOpenZoom: () => void;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onDelete?: () => void;
  cardRef?: (node?: Element | null) => void;
}

export const PageCard: React.FC<PageCardProps> = ({
  displayPosition,
  selected,
  thumbnailUrl,
  isRendering,
  onToggleSelect,
  onOpenZoom,
  onMoveLeft,
  onMoveRight,
  onDelete,
  cardRef,
}) => {
  return (
    <div
      ref={cardRef}
      className={`group relative rounded-2xl overflow-hidden transition-all duration-200 glass-panel border flex flex-col ${
        selected
          ? 'border-blue-500 shadow-lg shadow-blue-500/20 bg-blue-500/5 ring-2 ring-blue-500/40'
          : 'border-slate-800 light:border-slate-200 hover:border-slate-700 light:hover:border-slate-300 opacity-75 hover:opacity-100'
      }`}
    >
      {/* Header Info Bar */}
      <div className="p-2.5 flex items-center justify-between bg-slate-900/60 light:bg-slate-100 border-b border-slate-800/80 light:border-slate-200">
        <span className="text-xs font-bold text-slate-300 light:text-slate-700 flex items-center gap-1">
          Page {displayPosition}
        </span>

        {/* Checkbox Trigger */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect();
          }}
          className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${
            selected
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/40'
              : 'border border-slate-600 light:border-slate-400 hover:border-blue-400 bg-slate-800/40'
          }`}
          aria-label={`Select Page ${displayPosition}`}
        >
          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>
      </div>

      {/* Thumbnail Area */}
      <div
        onClick={onToggleSelect}
        className="relative aspect-[1/1.3] w-full bg-slate-950/80 light:bg-white flex items-center justify-center p-2 cursor-pointer overflow-hidden group-hover:bg-slate-900/50"
      >
        {thumbnailUrl ? (
          /* eslint-disable-next-html-element-content */
          <img
            src={thumbnailUrl}
            alt={`Page ${displayPosition}`}
            className="w-full h-full object-contain drop-shadow-md rounded transition-transform duration-300 group-hover:scale-102"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500/70" />
            <span className="text-[11px]">Rendering...</span>
          </div>
        )}

        {/* Hover Quick Action Buttons */}
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2.5">
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenZoom();
              }}
              className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-blue-600 text-white shadow transition-colors"
              title="Zoom page"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white shadow transition-colors"
                title="Remove page"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between">
            {onMoveLeft ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveLeft();
                }}
                className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white shadow transition-colors"
                title="Move left"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span />
            )}

            {onMoveRight && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveRight();
                }}
                className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white shadow transition-colors"
                title="Move right"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
