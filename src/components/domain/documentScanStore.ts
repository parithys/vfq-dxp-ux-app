// The simulated document scan: every document that is taken in is scanned, the result is kept per document and shown wherever the document is listed.
// Front-end only: no service is called. The outcome is mock data decided from the file name, so a review can see both results.

export type DocumentScanStatus = 'Scanning' | 'Passed' | 'Failed';

export interface DocumentScan {
  status: DocumentScanStatus;
  /** The scan's finding, in words: "No threats found" or what was found. Not set while scanning. */
  detail?: string;
  /** When the scan finished. */
  scannedAt?: string;
}

/** How long the simulated scan runs. */
export const SCAN_DURATION_MS = 1500;

/** The mock result for a file: a name that says it is a virus, malware, a threat or the EICAR test file fails; every other file passes. */
export function mockScanOutcome(fileName: string, now: Date = new Date()): DocumentScan {
  const scannedAt = now.toISOString();
  return /virus|malware|infected|threat|eicar/i.test(fileName)
    ? { status: 'Failed', detail: 'Threat detected: Mock.Test.Signature', scannedAt }
    : { status: 'Passed', detail: 'No threats found', scannedAt };
}

const results = new Map<string, DocumentScan>();
const listeners = new Set<() => void>();
let version = 0;
const emit = () => {
  version += 1;
  listeners.forEach((l) => l());
};

/** What is known of a document's scan: nothing before it has started. */
export const scanOf = (id: string): DocumentScan | undefined => results.get(id);

/** Starts the scan of a document that has not been scanned: Scanning now, its result after SCAN_DURATION_MS. */
export function startScan(document: { id: string; fileName: string }): void {
  if (results.has(document.id)) return;
  results.set(document.id, { status: 'Scanning' });
  emit();
  setTimeout(() => {
    if (!results.has(document.id)) return; // removed while it was being scanned
    results.set(document.id, mockScanOutcome(document.fileName));
    emit();
  }, SCAN_DURATION_MS);
}

/** Lets go of a document's scan, when the document is removed. */
export function forgetScan(id: string): void {
  if (results.delete(id)) emit();
}

export const subscribeScans = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const scanVersion = (): number => version;
