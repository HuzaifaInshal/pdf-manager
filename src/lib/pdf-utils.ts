import { PDFDocument } from 'pdf-lib';

/**
 * Format bytes into human-readable string (e.g. 1.2 MB)
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Generates an output filename for the extracted PDF
 */
export function generateOutputFileName(originalName: string, selectedCount: number): string {
  const baseName = originalName.replace(/\.pdf$/i, '');
  return `${baseName}_selected_${selectedCount}_pages.pdf`;
}

/**
 * Extract specific page indices from a source PDF ArrayBuffer and generate a new PDF Blob.
 *
 * @param sourceBuffer ArrayBuffer of original PDF
 * @param pageIndices Array of 0-based page indices to extract (ordered as desired)
 * @param onProgress Optional progress callback (0 - 100)
 */
export async function extractPdfPages(
  sourceBuffer: ArrayBuffer,
  pageIndices: number[],
  onProgress?: (progress: number, message: string) => void
): Promise<Blob> {
  if (!pageIndices || pageIndices.length === 0) {
    throw new Error('No pages selected for extraction.');
  }

  onProgress?.(10, 'Loading source document...');
  const srcDoc = await PDFDocument.load(sourceBuffer, { ignoreEncryption: true });

  onProgress?.(25, 'Creating output document...');
  const destDoc = await PDFDocument.create();

  onProgress?.(40, `Copying ${pageIndices.length} page(s)...`);
  const copiedPages = await destDoc.copyPages(srcDoc, pageIndices);

  const totalToCopy = copiedPages.length;
  for (let i = 0; i < totalToCopy; i++) {
    destDoc.addPage(copiedPages[i]);
    const currentProgress = 40 + Math.round(((i + 1) / totalToCopy) * 40);
    onProgress?.(currentProgress, `Assembled page ${i + 1} of ${totalToCopy}`);
  }

  onProgress?.(85, 'Finalizing and compressing output PDF...');
  const pdfBytes = await destDoc.save();

  onProgress?.(100, 'PDF Extraction Complete!');
  return new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
}

/**
 * Triggers a browser file download from a Blob object
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
