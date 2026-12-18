import { Button, forgetDocumentFile } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../SideDrawer';
import { useState } from 'react';
import type { AdditionalDocument } from '../DocumentUpload';
import { AttachmentsWidget } from '../AttachmentsDrawer';

/**
 * The Exception Request for an applicant under 18: the agent attaches the mandatory supporting document (the Court Type Order) and submits the
 * request for approval. Submit for Approval stays off until the document is uploaded. The request does not lift the age rule: it is the controlled
 * approval path for this customer - the order is held for the approver and cannot complete until they decide.
 */
export function ExceptionRequestModal({
  open,
  onClose,
  onSubmit,
  requirement,
  approverRole,
  document,
}: {
  open: boolean;
  onClose: () => void;
  /** Called with the uploaded supporting document when the agent submits the request. */
  onSubmit: (document: AdditionalDocument) => void;
  /** The configured document the exception requires (Court Type Order): the upload is attached under it. */
  requirement: { id: string; label: string } | undefined;
  /** Whose queue the request goes to, named to the agent. */
  approverRole: string;
  /** A document already attached to this exception, when there is one. */
  document?: AdditionalDocument;
}) {
  const [draftDoc, setDraftDoc] = useState<AdditionalDocument | undefined>(document);
  const label = requirement?.label ?? 'Supporting Document';
  // A file chosen here is held in memory at once (to be opened later); one that is never submitted is forgotten again.
  const dropDraft = () => {
    if (draftDoc && draftDoc.id !== document?.id) forgetDocumentFile(draftDoc.id);
  };
  const close = () => {
    dropDraft();
    onClose();
  };
  return (
    <Drawer
      open={open}
      onClose={close}
      title="Exception Request"
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button disabled={!draftDoc} onClick={() => draftDoc && onSubmit(draftDoc)}>
            Submit for Approval
          </Button>
        </>
      }
    >
      <p className="text-secondary">
        The customer is under 18. Upload the {label} to request an exception. The order is held for approval by the {approverRole} and cannot be completed until it is approved.
      </p>
      {/* The Court Type Order: the Attachments (Side-Drawer) widget, one document, attached under the configured requirement. It is submitted with the request only. */}
      <div className="mt-4">
        <AttachmentsWidget
          documents={draftDoc ? [draftDoc] : []}
          onChange={(docs) => setDraftDoc(docs[0])}
          maxDocuments={1}
          required
          label={label}
          documentType={label}
          requirementId={requirement?.id}
          heldIds={document ? [document.id] : []}
        />
      </div>
    </Drawer>
  );
}
