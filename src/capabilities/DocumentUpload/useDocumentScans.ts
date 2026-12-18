import { useEffect, useSyncExternalStore } from 'react';
import { scanOf, scanVersion, startScan, subscribeScans } from './documentScanStore';
import type { DocumentScan } from './documentScanStore';

/**
 * Scans every uploaded document in the list that has not been scanned yet, and returns what is known of each one's scan (re-rendering as results arrive).
 * Every list and preview of uploaded documents uses this, so a document is scanned once and reads the same wherever it is shown.
 */
export function useDocumentScans(documents: { id: string; fileName: string; capture?: 'upload' | 'scan' }[]): (id: string) => DocumentScan | undefined {
  useSyncExternalStore(subscribeScans, scanVersion, scanVersion);
  useEffect(() => {
    // Only an uploaded file is scanned: a document taken with Initiate Scan (or the camera) was scanned as it was taken, and shows no result.
    documents.filter((d) => d.capture === 'upload').forEach(startScan);
  }, [documents]);
  return scanOf;
}
