import { paperCopiesOf, type PaperCopy } from '../../engines/journeyDocuments';
import { withFileId } from '../../engines/orderFiles';

interface AttachedDocument {
  id?: string;
  label: string;
  fileName: string;
}

/**
 * What the CAF step and Additional Documents put on the order: the digital signature, the signed paper copies (scanned or uploaded; each kept under its stored file) and the
 * agent's documents. `documents` is passed in because a journey may leave some out (a VAT document its billing account no longer needs).
 */
export function cafAttachments(
  caf: { cafType?: string; signatureDataUrl?: string; paperPrimary?: PaperCopy | PaperCopy[]; paperSecondary?: PaperCopy | PaperCopy[] } | undefined,
  documents: readonly AttachedDocument[],
): { label: string; detail?: string; previewUrl?: string; fileId?: string }[] {
  return [
    ...(caf?.signatureDataUrl ? [{ label: 'Signed CAF', detail: `${caf.cafType ?? 'Digital'} signature`, previewUrl: caf.signatureDataUrl }] : []),
    ...paperCopiesOf(caf?.paperPrimary).map((c) => withFileId({ label: 'Signed CAF (Paper)', detail: c.fileName }, c.id)),
    ...paperCopiesOf(caf?.paperSecondary).map((c) => withFileId({ label: 'Signed Supplementary CAF (Paper)', detail: c.fileName }, c.id)),
    ...documents.map((d) => withFileId({ label: d.label, detail: d.fileName }, d.id)),
  ];
}

/** The CAF attachments of a journey's draft values (`values.caf`): the same set every journey with a CAF step puts on its order. */
export function cafAttachmentsOf(values: Record<string, unknown>) {
  const caf = values.caf as (Parameters<typeof cafAttachments>[0] & { additionalDocuments?: AttachedDocument[] }) | undefined;
  return cafAttachments(caf, caf?.additionalDocuments ?? []);
}
