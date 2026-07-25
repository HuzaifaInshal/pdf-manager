'use client';

import React, { useEffect, useRef } from 'react';
import { PageCard } from './PageCard';
import { PdfPageItem } from '@/types/pdf';

interface PageGridProps {
  pageItems: PdfPageItem[];
  selectedIds: Set<string>;
  thumbnails: Record<string, string>;
  renderingIds: Set<string>;
  onRequestThumbnails: (items: PdfPageItem[]) => void;
  onTogglePageItem: (pageId: string) => void;
  onOpenZoom: (item: PdfPageItem) => void;
  onMovePage: (fromPos: number, toPos: number) => void;
  onDeletePageItem: (pageId: string) => void;
}

export const PageGrid: React.FC<PageGridProps> = ({
  pageItems,
  selectedIds,
  thumbnails,
  renderingIds,
  onRequestThumbnails,
  onTogglePageItem,
  onOpenZoom,
  onMovePage,
  onDeletePageItem,
}) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const cardElementsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  // Setup IntersectionObserver for lazy thumbnail fetching as user scrolls
  useEffect(() => {
    const visibleItemIdsSet = new Set<string>();
    let timeoutId: NodeJS.Timeout;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const itemId = entry.target.getAttribute('data-item-id');
          if (itemId) {
            if (entry.isIntersecting) {
              visibleItemIdsSet.add(itemId);
            } else {
              visibleItemIdsSet.delete(itemId);
            }
          }
        });

        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (visibleItemIdsSet.size > 0) {
            const requested = pageItems.filter((p) => visibleItemIdsSet.has(p.id));
            if (requested.length > 0) {
              onRequestThumbnails(requested);
            }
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
  }, [pageItems, onRequestThumbnails]);

  const registerCardRef = (node: HTMLDivElement | null, itemId: string) => {
    if (node) {
      cardElementsRef.current.set(itemId, node);
      if (observerRef.current) {
        observerRef.current.observe(node);
      }
    } else {
      const existing = cardElementsRef.current.get(itemId);
      if (existing && observerRef.current) {
        observerRef.current.unobserve(existing);
      }
      cardElementsRef.current.delete(itemId);
    }
  };

  if (pageItems.length === 0) {
    return (
      <div className="w-full py-16 text-center text-slate-400 glass-panel rounded-2xl">
        No pages match current view filters.
      </div>
    );
  }

  return (
    <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 py-4">
      {pageItems.map((item, pos) => {
        const isSelected = selectedIds.has(item.id);
        const thumbnailUrl = thumbnails[item.id];
        const isRendering = renderingIds.has(item.id);

        return (
          <div
            key={item.id}
            data-item-id={item.id}
            ref={(node) => registerCardRef(node as HTMLDivElement, item.id)}
          >
            <PageCard
              originalIndex={item.originalPageIndex}
              displayPosition={pos + 1}
              selected={isSelected}
              thumbnailUrl={thumbnailUrl}
              isRendering={isRendering}
              onToggleSelect={() => onTogglePageItem(item.id)}
              onOpenZoom={() => onOpenZoom(item)}
              onMoveLeft={pos > 0 ? () => onMovePage(pos, pos - 1) : undefined}
              onMoveRight={pos < pageItems.length - 1 ? () => onMovePage(pos, pos + 1) : undefined}
              onDelete={() => onDeletePageItem(item.id)}
            />
          </div>
        );
      })}
    </div>
  );
};
