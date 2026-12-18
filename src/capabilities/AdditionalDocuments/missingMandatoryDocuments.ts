import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';

/** A document type the order requires, asked for on its own upload card. */
export interface MandatoryDocument {
  id: string;
  label: string;
}

/** The mandatory document types that have no document yet; a document whose scan failed (`failed`) does not count as one. */
export const missingMandatoryDocuments = (mandatory: MandatoryDocument[], documents: AdditionalDocument[], failed: (document: AdditionalDocument) => boolean = () => false): MandatoryDocument[] =>
  mandatory.filter((m) => !documents.some((d) => d.requirementId === m.id && !failed(d)));
