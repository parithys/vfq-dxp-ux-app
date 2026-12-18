import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { AttachmentsWidget } from '../AttachmentsDrawer';

/**
 * One supporting document, uploaded where the data it supports is entered (a VAT registration number, say) rather than only at the end of the
 * journey. It is the Attachments (Side-Drawer) widget for a single document: the file is checked against the shared upload rules and attached at once under
 * the document requirement it satisfies, so Additional Documents later shows it as already attached. Required: the caller gates its own Continue on `document`
 * being present.
 */
export function SupportingDocumentField({
  label,
  requirement,
  document,
  onChange,
}: {
  label: string;
  /** The configured document type this upload satisfies (its id is what Additional Documents matches on). */
  requirement?: { id: string; label: string };
  document: AdditionalDocument | undefined;
  onChange: (document: AdditionalDocument | undefined) => void;
}) {
  return (
    <AttachmentsWidget
      documents={document ? [document] : []}
      onChange={(docs) => onChange(docs[0])}
      maxDocuments={1}
      required
      label={label}
      documentType={requirement?.label ?? label}
      requirementId={requirement?.id}
    />
  );
}
