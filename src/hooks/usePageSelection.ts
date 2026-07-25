import { useState, useCallback, useMemo, useEffect } from 'react';
import { parsePageRangeInput, formatPageIndicesToRangeString } from '@/lib/range-parser';
import { PdfFileDetails, PdfPageItem, PageSourceSpec } from '@/types/pdf';

export function usePageSelection(fileList: PdfFileDetails[]) {
  const [pageItems, setPageItems] = useState<PdfPageItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Re-generate pageItems when fileList changes while preserving order and selections for existing files
  useEffect(() => {
    if (fileList.length === 0) {
      setPageItems([]);
      setSelectedIds(new Set());
      return;
    }

    setPageItems((prevItems) => {
      // Find existing pages that belong to active files
      const activeFileIds = new Set(fileList.map((f) => f.id));
      const retainedPages = prevItems.filter((p) => activeFileIds.has(p.fileId));

      // Find new files that don't have pages in retainedPages yet
      const existingFileIdsInGrid = new Set(retainedPages.map((p) => p.fileId));
      const newPagesToAdd: PdfPageItem[] = [];

      fileList.forEach((file, fileIndex) => {
        if (!existingFileIdsInGrid.has(file.id)) {
          for (let pIdx = 0; pIdx < file.totalPages; pIdx++) {
            const pageId = `${file.id}-page-${pIdx}`;
            newPagesToAdd.push({
              id: pageId,
              fileId: file.id,
              fileIndex,
              originalPageIndex: pIdx,
              displayPosition: 0, // calculated below
              selected: true,
            });
          }
        }
      });

      const updatedList = [...retainedPages, ...newPagesToAdd];

      // Re-calculate display positions
      return updatedList.map((item, idx) => ({
        ...item,
        displayPosition: idx + 1,
      }));
    });

    // Auto select newly added pages
    setSelectedIds((prevSelected) => {
      const nextSelected = new Set(prevSelected);
      fileList.forEach((file) => {
        for (let pIdx = 0; pIdx < file.totalPages; pIdx++) {
          nextSelected.add(`${file.id}-page-${pIdx}`);
        }
      });
      return nextSelected;
    });
  }, [fileList]);

  const togglePageItem = useCallback((pageId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(pageItems.map((p) => p.id)));
  }, [pageItems]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const selectOdd = useCallback(() => {
    const odds = pageItems.filter((_, idx) => (idx + 1) % 2 !== 0).map((p) => p.id);
    setSelectedIds(new Set(odds));
  }, [pageItems]);

  const selectEven = useCallback(() => {
    const evens = pageItems.filter((_, idx) => (idx + 1) % 2 === 0).map((p) => p.id);
    setSelectedIds(new Set(evens));
  }, [pageItems]);

  const invertSelection = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set<string>();
      for (const item of pageItems) {
        if (!prev.has(item.id)) {
          next.add(item.id);
        }
      }
      return next;
    });
  }, [pageItems]);

  const applyRangeInput = useCallback(
    (inputString: string) => {
      const totalPages = pageItems.length;
      const parsed0BasedIndices = parsePageRangeInput(inputString, totalPages);
      const selectedIdList = parsed0BasedIndices
        .map((idx) => pageItems[idx]?.id)
        .filter(Boolean) as string[];
      setSelectedIds(new Set(selectedIdList));
    },
    [pageItems]
  );

  const movePage = useCallback((fromPos: number, toPos: number) => {
    setPageItems((prev) => {
      if (fromPos < 0 || fromPos >= prev.length || toPos < 0 || toPos >= prev.length) {
        return prev;
      }
      const updated = [...prev];
      const [movedItem] = updated.splice(fromPos, 1);
      updated.splice(toPos, 0, movedItem);
      return updated.map((item, idx) => ({ ...item, displayPosition: idx + 1 }));
    });
  }, []);

  const deletePageItem = useCallback((pageId: string) => {
    setPageItems((prev) => {
      const updated = prev.filter((item) => item.id !== pageId);
      return updated.map((item, idx) => ({ ...item, displayPosition: idx + 1 }));
    });
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(pageId);
      return next;
    });
  }, []);

  // Build ordered extraction specs with file buffers
  const finalExtractionSpecs = useMemo(() => {
    const fileBufferMap = new Map(fileList.map((f) => [f.id, f.arrayBuffer]));
    const specs: PageSourceSpec[] = [];

    pageItems.forEach((item) => {
      if (selectedIds.has(item.id)) {
        const sourceBuffer = fileBufferMap.get(item.fileId);
        if (sourceBuffer) {
          specs.push({
            fileId: item.fileId,
            sourceBuffer,
            pageIndex: item.originalPageIndex,
          });
        }
      }
    });

    return specs;
  }, [fileList, pageItems, selectedIds]);

  const rangeString = useMemo(() => {
    const selectedPositions = pageItems
      .map((item, pos) => (selectedIds.has(item.id) ? pos : -1))
      .filter((pos) => pos !== -1);
    return formatPageIndicesToRangeString(selectedPositions);
  }, [pageItems, selectedIds]);

  return {
    pageItems,
    selectedIds,
    finalExtractionSpecs,
    rangeString,
    togglePageItem,
    selectAll,
    clearSelection,
    selectOdd,
    selectEven,
    invertSelection,
    applyRangeInput,
    movePage,
    deletePageItem,
  };
}
