import { documentFileOf, rememberDocumentFile } from '@vfq-it-stack/dxp-ui';

// The documents scanned or uploaded in a journey are kept with the order they belong to: an order's attachment carries the id (`fileId`) the file is stored under in the session
// file store (the same store the uploaders write to), and the approval screens open it from there. The store holds a file for the life of the browser session; a file that is
// no longer in it (after a reload) is reported by `orderFileOf` as missing, never invented.

let sequence = 0;

/** Stores a captured image or file (a data URL) for an order and returns the id it is kept under; undefined when there is nothing to keep. */
export function keepOrderFile(dataUrl: string | undefined): string | undefined {
  const mime = /^data:([^;,]+)/.exec(dataUrl ?? '')?.[1];
  if (!dataUrl || !mime) return undefined;
  sequence += 1;
  const id = `order-file-${Date.now().toString(36)}-${sequence}`;
  rememberDocumentFile(id, dataUrl, mime);
  return id;
}

/** The stored content of an attachment's file, or undefined when the attachment has none or the store no longer holds it. */
export const orderFileOf = (fileId: string | undefined): { dataUrl: string; mime: string } | undefined => (fileId ? documentFileOf(fileId) : undefined);

/** The attachment fields for a file the journey already stored under `id` (an upload): nothing to add when it has none. */
export const withFileId = <T extends object>(row: T, id: string | undefined): T & { fileId?: string } => (id ? { ...row, fileId: id } : row);
