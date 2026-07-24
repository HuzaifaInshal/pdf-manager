export interface PdfFileDetails {
  name: string;
  size: number;
  totalPages: number;
  arrayBuffer: ArrayBuffer;
  lastModified: number;
}

export interface PdfPageItem {
  pageIndex: number; // 0-based
  pageNumber: number; // 1-based display number
  selected: boolean;
  thumbnailUrl?: string;
  isRendering?: boolean;
}

export interface SelectionStats {
  total: number;
  selectedCount: number;
  selectedIndices: number[];
}

export interface ExportProgress {
  status: 'idle' | 'preparing' | 'copying' | 'saving' | 'completed' | 'error';
  progress: number; // 0 - 100
  message?: string;
  error?: string;
}

export type ThemeMode = 'dark' | 'light' | 'system';
