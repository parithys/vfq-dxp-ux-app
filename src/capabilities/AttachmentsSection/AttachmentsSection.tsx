import { useState } from 'react';
import type { ReactNode } from 'react';
import { Card, DocumentCaptureActions } from '@vfq-it-stack/dxp-ui';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { DocumentList } from '../../components/domain/DocumentList';
import type { ListedDocument } from '../../components/domain/DocumentList';
import { holdDocument, releaseDocument } from '../../components/domain/heldDocuments';
import { ScanReview } from '../../components/domain/ScanReview';
import { UploadDropZone } from '../../components/domain/UploadDropZone';
import { useScanReview } from '../../components/domain/useScanReview';

/**
 * Attachments, as a dedicated section: any number of documents uploaded, all of them listed with file name, file size, scan result and a delete option, and a
 * click on a file name previews the document in a side drawer.
 *
 * By default the section holds the files itself (`documents` / `onChange`, checked against the upload rules). A journey that owns what happens to a file - an
 * audit trail, its own checks, its own record - passes `onFiles` (it receives every file, uploaded or scanned) and `onRemove`, and the section stores and
 * validates nothing. `readOnly` shows the list only (no upload, no delete). `bare` leaves out the card and its title, for a screen that has its own.
 */
export function AttachmentsSection<T extends ListedDocument = AdditionalDocument>({
  documents,
  onChange,
  title = 'Attachments',
  documentType = 'Attachment',
  bare = false,
  accept,
  readOnly = false,
  onFiles,
  onRemove,
  empty,
  multiple = true,
}: {
  documents: T[];
  onChange?: (documents: T[]) => void;
  title?: string;
  /** What each document is, for the scan's file name and the controls' accessible names. */
  documentType?: string;
  bare?: boolean;
  /** What the file picker offers; the default is PDF and JPG. */
  accept?: string;
  readOnly?: boolean;
  /** The caller takes every file (an upload or an accepted scan) in place of the section. */
  onFiles?: (files: File[], capture: 'upload' | 'scan') => void;
  /** The caller removes a document, in place of the section. */
  onRemove?: (document: T) => void;
  /** What to show when there are no documents (default: "No documents uploaded yet."). */
  empty?: ReactNode;
  /** One file at a time (a journey that records each file as it comes in cannot take several at once). Default: several. */
  multiple?: boolean;
}) {
  const [error, setError] = useState('');
  const review = useScanReview(documentType);
  const take = async (files: File[], capture: 'upload' | 'scan') => {
    if (onFiles) {
      onFiles(files, capture);
      return;
    }
    const added: AdditionalDocument[] = [];
    const problems: string[] = [];
    for (const file of files) {
      const { document, problem } = await holdDocument(file, documentType, undefined, capture);
      if (document) added.push(document);
      if (problem) problems.push(`${file.name}: ${problem}`);
    }
    setError(problems.join(' '));
    if (added.length > 0) onChange?.([...documents, ...(added as unknown as T[])]);
  };
  const remove = onRemove ?? ((d: T) => { releaseDocument(d); onChange?.(documents.filter((x) => x.id !== d.id)); });
  const body = (
    <>
      {!readOnly && (
        <>
          {/* The drop zone: files can be dragged onto it, or added with the buttons (Upload Document, Initiate Scan). */}
          <UploadDropZone title="Upload or Scan Attachments" hint="Drag and drop files here, or use the buttons to add files." onDropFiles={(files) => void take(files, 'upload')}>
            <DocumentCaptureActions
              what={documentType.toLowerCase()}
              documentType={documentType}
              uploadOnWeb
              multiple={multiple}
              accept={accept}
              onFile={review.stage}
              onUpload={(f) => void take([f], 'upload')}
              onUploadMany={(files) => void take(files, 'upload')}
            />
          </UploadDropZone>
          {/* A scan is reviewed here (Accept / Retake / Add Page) before it joins the list; an uploaded file goes into the list at once. */}
          <ScanReview review={review} onAccept={(f) => void take([f], 'scan')} />
        </>
      )}
      {error && (
        <p role="alert" className="text-danger text-[length:var(--fs-caption)]">
          {error}
        </p>
      )}
      {documents.length === 0 ? (
        (empty ?? <p className="caption-muted">No documents uploaded yet.</p>)
      ) : (
        <DocumentList documents={documents} ariaLabel={title} rich onRemove={readOnly ? undefined : remove} />
      )}
    </>
  );
  if (bare) return <div className="stack gap-3">{body}</div>;
  return (
    <Card className="p-5 stack gap-3">
      <h3 className="title title-sm">{title}</h3>
      {body}
    </Card>
  );
}
