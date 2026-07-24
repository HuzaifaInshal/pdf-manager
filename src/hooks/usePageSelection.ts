import { useState, useCallback, useMemo, useEffect } from 'react';
import { parsePageRangeInput, formatPageIndicesToRangeString } from '@/lib/range-parser';

export function usePageSelection(totalPages: number) {
  // Array of original 0-based page indices representing the current ordered list of pages
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  // Set of selected page indices (by original 0-based page index)
  const [selectedSet, setSelectedSet] = useState<Set<number>>(new Set());

  // Initialize page order when totalPages changes
  useEffect(() => {
    if (totalPages > 0) {
      const initial = Array.from({ length: totalPages }, (_, i) => i);
      setPageOrder(initial);
      setSelectedSet(new Set(initial)); // Default: all selected
    } else {
      setPageOrder([]);
      setSelectedSet(new Set());
    }
  }, [totalPages]);

  const togglePage = useCallback((originalIndex: number) => {
    setSelectedSet((prev) => {
      const next = new Set(prev);
      if (next.has(originalIndex)) {
        next.delete(originalIndex);
      } else {
        next.add(originalIndex);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedSet(new Set(pageOrder));
  }, [pageOrder]);

  const clearSelection = useCallback(() => {
    setSelectedSet(new Set());
  }, []);

  const selectOdd = useCallback(() => {
    const odds = pageOrder.filter((_, orderIdx) => (orderIdx + 1) % 2 !== 0);
    setSelectedSet(new Set(odds));
  }, [pageOrder]);

  const selectEven = useCallback(() => {
    const evens = pageOrder.filter((_, orderIdx) => (orderIdx + 1) % 2 === 0);
    setSelectedSet(new Set(evens));
  }, [pageOrder]);

  const invertSelection = useCallback(() => {
    setSelectedSet((prev) => {
      const next = new Set<number>();
      for (const idx of pageOrder) {
        if (!prev.has(idx)) {
          next.add(idx);
        }
      }
      return next;
    });
  }, [pageOrder]);

  const applyRangeInput = useCallback(
    (inputString: string) => {
      const parsedIndices = parsePageRangeInput(inputString, totalPages);
      setSelectedSet(new Set(parsedIndices));
    },
    [totalPages]
  );

  const movePage = useCallback((fromPos: number, toPos: number) => {
    setPageOrder((prev) => {
      if (fromPos < 0 || fromPos >= prev.length || toPos < 0 || toPos >= prev.length) {
        return prev;
      }
      const updated = [...prev];
      const [movedItem] = updated.splice(fromPos, 1);
      updated.splice(toPos, 0, movedItem);
      return updated;
    });
  }, []);

  const deletePageFromList = useCallback((originalIndex: number) => {
    setPageOrder((prev) => prev.filter((idx) => idx !== originalIndex));
    setSelectedSet((prev) => {
      const next = new Set(prev);
      next.delete(originalIndex);
      return next;
    });
  }, []);

  // Ordered list of selected page indices ready for pdf-lib extraction
  const finalExtractionIndices = useMemo(() => {
    return pageOrder.filter((origIdx) => selectedSet.has(origIdx));
  }, [pageOrder, selectedSet]);

  const rangeString = useMemo(() => {
    // Map current selected indices to their 1-based display numbers
    const selectedDisplayNumbers = pageOrder
      .map((origIdx, pos) => (selectedSet.has(origIdx) ? pos : -1))
      .filter((pos) => pos !== -1);
    return formatPageIndicesToRangeString(selectedDisplayNumbers);
  }, [pageOrder, selectedSet]);

  return {
    pageOrder,
    selectedSet,
    finalExtractionIndices,
    rangeString,
    togglePage,
    selectAll,
    clearSelection,
    selectOdd,
    selectEven,
    invertSelection,
    applyRangeInput,
    movePage,
    deletePageFromList,
  };
}
