import { useState } from 'react';
import { Button, DocumentCaptureActions } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../SideDrawer';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { UPLOAD_RULES } from '../../components/domain/documentUploadRules';
import { DocumentList } from '../../components/domain/DocumentList';
import { holdDocument, releaseDocument } from '../../components/domain/heldDocuments';
import { ScanReview } from '../../components/domain/ScanReview';
import { UploadDropZone } from '../../components/domain/UploadDropZone';
import { useScanReview } from '../../components/domain/useScanReview';

export interface AttachmentsWidgetProps {
  documents: AdditionalDocument[];
  onChange: (documents: AdditionalDocument[]) => void;
  /** 1 (the default) is a single document: a new file replaces the held one. More is several, up to that number. */
  maxDocuments?: number;
  required?: boolean;
  documentType?: string;
  /** The caption above the upload (default: the document type). */
  label?: string;
  /** The document requirement each document satisfies (its id is what the journey matches on). */
  requirementId?: string;
  /** Documents the caller already holds (applied earlier): the widget never lets go of their files, so Cancel leaves them as they were. */
  heldIds?: string[];
  /** Only the upload slot and the documents: no caption above it and no format / count line under it. */
  bare?: boolean;
}

/**
 * The upload itself: the capture buttons in a dashed slot, a scan waiting to be accepted, and the documents below in a ruled list. What it takes is
 * configuration: `maxDocuments` of 1 is a single document, more is several. The side drawer shows this; it can be shown anywhere else as it is.
 */
export function AttachmentsWidget({ documents, onChange, maxDocuments = 1, required = false, documentType = 'Attachment', label = documentType, bare = false, requirementId, heldIds = [] }: AttachmentsWidgetProps) {
  const [error, setError] = useState('');
  const review = useScanReview(documentType);
  const single = maxDocuments <= 1;
  const room = maxDocuments - documents.length;
  const take = async (files: File[], capture: 'upload' | 'scan') => {
    const added: AdditionalDocument[] = [];
    const problems: string[] = [];
    for (const file of files.slice(0, single ? 1 : Math.max(room, 0))) {
      const { document, problem } = await holdDocument(file, documentType, requirementId, capture);
      if (document) added.push(document);
      if (problem) problems.push(`${file.name}: ${problem}`);
    }
    if (files.length > added.length + problems.length) problems.push(`Only ${maxDocuments} document${maxDocuments === 1 ? '' : 's'} can be attached.`);
    setError(problems.join(' '));
    if (added.length === 0) return;
    if (single) documents.filter((d) => !heldIds.includes(d.id)).forEach(releaseDocument);
    onChange(single ? added : [...documents, ...added]);
  };
  return (
    <div className="space-y-1">
      {!bare && (
        <p className="text-[length:var(--fs-label)] text-fg font-semibold">
          {label}
          {required && (
            <span className="text-[var(--field-border-error)]" aria-hidden="true">
              {' *'}
            </span>
          )}
        </p>
      )}
      <UploadDropZone
        title={single ? 'Upload or Scan a Document' : 'Upload or Scan Documents'}
        hint={single ? 'Drag and drop a file here, or use the buttons to add it.' : 'Drag and drop files here, or use the buttons to add files.'}
        onDropFiles={(files) => void take(files, 'upload')}
      >
        <DocumentCaptureActions
          what={documentType.toLowerCase()}
          documentType={documentType}
          hasDocument={single && documents.length > 0}
          uploadOnWeb
          multiple={!single}
          disabled={!single && room <= 0}
          disabledTitle={`The most that can be attached is ${maxDocuments}.`}
          onFile={review.stage}
          onUpload={(f) => void take([f], 'upload')}
          onUploadMany={(files) => void take(files, 'upload')}
        />
      </UploadDropZone>
      {/* A scan is reviewed here (Accept / Retake) before it is added; an uploaded file is added at once. */}
      <ScanReview review={review} onAccept={(f) => void take([f], 'scan')} />
      {!bare && (
        <p className="caption-muted">
          {single ? '' : `${documents.length} of ${maxDocuments} documents. `}
          {UPLOAD_RULES.supporting.formatsLabel}, up to {UPLOAD_RULES.supporting.maxLabel}
          {single ? '' : ' each'}.
        </p>
      )}
      {error && (
        <p role="alert" className="text-danger text-[length:var(--fs-caption)]">
          {error}
        </p>
      )}
      {/* The documents, below the upload, in the same ruled list as the Attachments section: name (opens a preview), size and a delete on each row. */}
      {documents.length > 0 && (
        <DocumentList documents={documents} ariaLabel={label} rich onRemove={(d) => { if (!heldIds.includes(d.id)) releaseDocument(d); onChange(documents.filter((x) => x.id !== d.id)); }} />
      )}
    </div>
  );
}

/**
 * The upload widget inside a side drawer (AttachmentsWidget, with Cancel and Apply). `maxDocuments` of 1 is a single document, more is several;
 * `required` holds Apply until at least one document is in. Cancel leaves `documents` as it was.
 */
export function AttachmentsDrawer(props: AttachmentsDrawerProps) {
  return props.open ? <OpenAttachmentsDrawer {...props} /> : null;
}

interface AttachmentsDrawerProps extends Omit<AttachmentsWidgetProps, 'onChange'> {
  open: boolean;
  onClose: () => void;
  title: string;
  onApply: (documents: AdditionalDocument[]) => void;
}

function OpenAttachmentsDrawer({ open, onClose, title, documents, onApply, maxDocuments = 1, required = false, documentType = 'Attachment', label = documentType, requirementId }: AttachmentsDrawerProps) {
  // The draft starts from what the caller holds each time the drawer opens: the open drawer is its own component, mounted fresh.
  const [draft, setDraft] = useState<AdditionalDocument[]>(documents);
  const cancel = () => {
    // A document added in this session and not applied is let go.
    draft.filter((d) => !documents.some((x) => x.id === d.id)).forEach(releaseDocument);
    onClose();
  };
  return (
    <Drawer
      open={open}
      onClose={cancel}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={cancel}>
            Cancel
          </Button>
          <Button disabled={required && draft.length === 0} onClick={() => { onApply(draft); onClose(); }}>
            Apply
          </Button>
        </>
      }
    >
      <AttachmentsWidget documents={draft} onChange={setDraft} maxDocuments={maxDocuments} required={required} documentType={documentType} label={label} requirementId={requirementId} />
    </Drawer>
  );
}
