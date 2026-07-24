'use client';

import React, { useEffect, useRef } from 'react';
import { PageCard } from './PageCard';

interface PageGridProps {
  pageOrder: number[]; // Array of original 0-based page indices
  selectedSet: Set<number>;
  thumbnails: Record<number, string>;
  renderingIndices: Set<number>;
  onRequestThumbnails: (pageIndices: number[]) => void;
  onTogglePage: (originalIndex: number) => void;
  onOpenZoom: (originalIndex: number) => void;
  onMovePage: (fromPos: number, toPos: number) => void;
  onDeletePage: (originalIndex: number) => void;
}

export const PageGrid: React.FC<PageGridProps> = ({
  pageOrder,
  selectedSet,
  thumbnails,
  renderingIndices,
  onRequestThumbnails,
  onTogglePage,
  onOpenZoom,
  onMovePage,
  onDeletePage,
}) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const cardElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());

  // Setup IntersectionObserver for lazy thumbnail fetching as user scrolls
  useEffect(() => {
    const visibleIndicesSet = new Set<number>();
    let timeoutId: NodeJS.Timeout;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const indexAttr = entry.target.getAttribute('data-original-index');
          if (indexAttr !== null) {
            const pageIdx = parseInt(indexAttr, 10);
            if (entry.isIntersecting) {
              visibleIndicesSet.add(pageIdx);
            } else {
              visibleIndicesSet.delete(pageIdx);
            }
          }
        });

        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (visibleIndicesSet.size > 0) {
            onRequestThumbnails(Array.from(visibleIndicesSet));
          }
        }, 100);
      },
      {
        rootMargin: '200px 0px',
        threshold: 0.01,
      }
    );

    observerRef.current = observer;

    // Observe all currently registered card elements
    cardElementsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [pageOrder, onRequestThumbnails]);

  const registerCardRef = (node: HTMLDivElement | null, pageIdx: number) => {
    if (node) {
      cardElementsRef.current.set(pageIdx, node);
      if (observerRef.current) {
        observerRef.current.observe(node);
      }
    } else {
      const existing = cardElementsRef.current.get(pageIdx);
      if (existing && observerRef.current) {
        observerRef.current.unobserve(existing);
      }
      cardElementsRef.current.delete(pageIdx);
    }
  };

  if (pageOrder.length === 0) {
    return (
      <div className="w-full py-16 text-center text-slate-400 glass-panel rounded-2xl">
        No pages match current view filters.
      </div>
    );
  }

  return (
    <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 py-4">
      {pageOrder.map((origIdx, pos) => {
        const isSelected = selectedSet.has(origIdx);
        const thumbnailUrl = thumbnails[origIdx];
        const isRendering = renderingIndices.has(origIdx);

        return (
          <div
            key={`page-${origIdx}`}
            data-original-index={origIdx}
            ref={(node) => registerCardRef(node as HTMLDivElement, origIdx)}
          >
            <PageCard
              originalIndex={origIdx}
              displayPosition={pos + 1}
              selected={isSelected}
              thumbnailUrl={thumbnailUrl}
              isRendering={isRendering}
              onToggleSelect={() => onTogglePage(origIdx)}
              onOpenZoom={() => onOpenZoom(origIdx)}
              onMoveLeft={pos > 0 ? () => onMovePage(pos, pos - 1) : undefined}
              onMoveRight={pos < pageOrder.length - 1 ? () => onMovePage(pos, pos + 1) : undefined}
              onDelete={() => onDeletePage(origIdx)}
            />
          </div>
        );
      })}
    </div>
  );
};
