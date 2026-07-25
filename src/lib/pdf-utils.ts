import { PDFDocument } from 'pdf-lib';
import { PageSourceSpec, ExportSettings } from '@/types/pdf';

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
export function generateOutputFileName(originalName: string, selectedCount: number, isMulti: boolean): string {
  if (isMulti) {
    return `merged_pdf_${selectedCount}_pages.pdf`;
  }
  const baseName = originalName.replace(/\.pdf$/i, '');
  return `${baseName}_selected_${selectedCount}_pages.pdf`;
}

/**
 * Extract pages from one or multiple PDF ArrayBuffers and assemble into a single PDF Blob.
 * Optionally encrypts the output PDF with a user password.
 */
export async function extractAndMergePdfPages(
  pageSpecs: PageSourceSpec[],
  settings?: ExportSettings,
  onProgress?: (progress: number, message: string) => void
): Promise<Blob> {
  if (!pageSpecs || pageSpecs.length === 0) {
    throw new Error('No pages selected for extraction.');
  }

  onProgress?.(10, 'Creating destination document...');
  const destDoc = await PDFDocument.create();

  // Cache loaded PDFDocument instances by fileId to avoid re-parsing same buffer
  const loadedDocMap = new Map<string, PDFDocument>();

  const totalToCopy = pageSpecs.length;

  for (let i = 0; i < totalToCopy; i++) {
    const spec = pageSpecs[i];
    let srcDoc = loadedDocMap.get(spec.fileId);

    if (!srcDoc) {
      srcDoc = await PDFDocument.load(spec.sourceBuffer, { ignoreEncryption: true });
      loadedDocMap.set(spec.fileId, srcDoc);
    }

    const [copiedPage] = await destDoc.copyPages(srcDoc, [spec.pageIndex]);
    destDoc.addPage(copiedPage);

    const currentProgress = 10 + Math.round(((i + 1) / totalToCopy) * 70);
    onProgress?.(currentProgress, `Assembled page ${i + 1} of ${totalToCopy}`);
  }

  // Handle Password Encryption if enabled
  if (settings?.enableEncryption && settings.userPassword) {
    onProgress?.(85, 'Applying password encryption...');
    if (typeof (destDoc as unknown as { encrypt?: Function }).encrypt === 'function') {
      (destDoc as unknown as { encrypt: Function }).encrypt({
        userPassword: settings.userPassword,
        ownerPassword: settings.userPassword,
        permissions: {
          printing: 'highResolution',
          modifying: false,
          copying: false,
          annotating: false,
        },
      });
    }
  }

  onProgress?.(92, 'Compressing and finalizing output PDF...');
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
