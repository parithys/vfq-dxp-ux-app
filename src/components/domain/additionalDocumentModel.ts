// The document the document capabilities and the Additional Documents uploader pass around, and the helper that opens a held copy: in a file of their own so the
// shared list and preview can use them without importing the uploader that uses them.

export interface AdditionalDocument {
  /** Local id - a session artefact, not a persisted record, same as CafDocument. */
  id: string;
  /** Agent-typed, not from a fixed vocabulary (2026-09-28 request) - e.g.
   * "Employer Letter", "Utility Bill". Unlike CafDocumentUpload's signed-
   * paperwork types, this app has no fixed taxonomy for post-signature
   * supporting documents, so the agent names each one as it is added. */
  label: string;
  fileName: string;
  sizeBytes: number;
  /** The document's page count, when it is a PDF whose pages could be counted (an image has none). */
  pageCount?: number;
  /** The requirement this document satisfies (see engines/journeyDocuments.ts), when it was uploaded for one. */
  requirementId?: string;
  /**
   * Set by this uploader on a document attached in its own section. Only such a document can be removed here: one collected earlier in the journey (the Star Number Discount
   * Approval, the VAT certificate, an exception's evidence) carries no origin, is listed to be opened, and belongs to the step that collected it.
   */
  origin?: 'additional-documents';
  /** How the file came in: chosen from the device (`upload`) or taken by Initiate Scan / the camera (`scan`). Only an upload is scanned for threats; a scan was made when the document was taken. */
  capture?: 'upload' | 'scan';
}

/** A data URL as an object URL: browsers will not open a data: URL as a page, but they open a blob. */
export function blobUrlOf(dataUrl: string): string | undefined {
  const m = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl);
  if (!m) return undefined;
  const bytes = m[2] ? Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(m[3]));
  return URL.createObjectURL(new Blob([bytes], { type: m[1] || 'application/octet-stream' }));
}
