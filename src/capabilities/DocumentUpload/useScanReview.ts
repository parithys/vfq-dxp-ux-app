import { useRef, useState } from 'react';
import { detectDeviceType, pdfFromImageFiles, scannedFileName, useDocumentScan } from '@vfq-it-stack/dxp-ui';

/**
 * A scan (or a camera capture) is not attached at once: it is shown to the agent first, to Accept (it goes into the list) or Retake. An uploaded file needs
 * no review, so the capture control sends scans to `stage` and uploads straight to the list.
 *
 * On the web a document can take more than one page: Add Page scans the next page onto the same document (the desk scanner's numbered pages, as Additional
 * Documents' flatbed scan has always done), each page can be deleted, and Accept joins the pages into one PDF named for the document type. A new Initiate
 * Scan starts a new document. Retake scans the document again from its first page on the web; on a tablet it clears the picture and the camera is opened again
 * from the capture control (a tablet has no desk scanner, so no Add Page).
 */
export function useScanReview(documentType: string) {
  const [pages, setPages] = useState<File[]>([]);
  const [combineError, setCombineError] = useState<string | null>(null);
  const scansTaken = useRef(0);
  const scan = useDocumentScan(documentType);
  const tablet = detectDeviceType() === 'tablet';
  const discard = () => {
    scansTaken.current = 0;
    setCombineError(null);
    setPages([]);
  };
  const startWith = (file: File) => {
    scansTaken.current = 1;
    setCombineError(null);
    setPages([file]);
  };
  return {
    pages,
    /** The first page: truthy while a scan is waiting for review. */
    staged: pages[0] as File | undefined,
    stage: (file: File | undefined) => (file ? startWith(file) : discard()),
    discard,
    retake: () => (tablet ? discard() : void scan.scan(startWith)),
    /** Add Page: the desk scanner takes the next page of the same document (web only). */
    canAddPage: !tablet,
    addPage: () => {
      scansTaken.current += 1;
      void scan.scan((f) => setPages((p) => [...p, f]), scansTaken.current);
    },
    removePage: (index: number) => setPages((p) => p.filter((_, i) => i !== index)),
    /** The file to attach: the one scan as it is, or every page joined into one PDF. Nothing when the pages could not be joined. */
    async document(): Promise<File | undefined> {
      if (pages.length <= 1) return pages[0];
      try {
        return await pdfFromImageFiles(pages, scannedFileName(new Date(), documentType, 'pdf'));
      } catch (e) {
        setCombineError(e instanceof Error ? e.message : 'The pages could not be combined into one document.');
        return undefined;
      }
    },
    scanning: scan.scanning,
    error: scan.error ?? combineError,
  };
}

export type ScanReviewState = ReturnType<typeof useScanReview>;
