export interface PdfFileDetails {
  id: string; // Unique file ID
  name: string;
  size: number;
  totalPages: number;
  arrayBuffer: ArrayBuffer;
  lastModified: number;
  isEncrypted?: boolean;
  password?: string;
}

export interface PageSourceSpec {
  fileId: string;
  sourceBuffer: ArrayBuffer;
  pageIndex: number; // 0-based index in source PDF
}

export interface PdfPageItem {
  id: string; // Unique page instance ID
  fileId: string;
  fileIndex: number; // Index in the files array
  originalPageIndex: number; // 0-based index in source PDF
  displayPosition: number; // 1-based display number in grid
  selected: boolean;
  thumbnailUrl?: string;
  isRendering?: boolean;
}

export interface PasswordPromptState {
  isOpen: boolean;
  file: File | null;
  fileId: string | null;
  error?: string | null;
}

export interface ExportSettings {
  enableEncryption: boolean;
  userPassword?: string;
}

export interface ExportProgress {
  status: 'idle' | 'preparing' | 'copying' | 'saving' | 'completed' | 'error';
  progress: number; // 0 - 100
  message?: string;
  error?: string;
}

export type ThemeMode = 'dark' | 'light' | 'system';
