import { useState } from 'react';
import { Card, DocumentCaptureActions } from '@vfq-it-stack/dxp-ui';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { DocumentList } from '../DocumentUpload/DocumentList';
import { holdDocument, releaseDocument } from '../DocumentUpload/heldDocuments';
import { ScanReview } from '../DocumentUpload/ScanReview';
import { UploadDropZone } from '../DocumentUpload/UploadDropZone';
import { useScanReview } from '../DocumentUpload/useScanReview';

/**
 * Attachments, as a dedicated section: any number of documents uploaded, all of them listed with file name, file size and a delete option, and a
 * click on a file name previews the document in a side drawer.
 */
export function AttachmentsSection({
  documents,
  onChange,
  title = 'Attachments',
  documentType = 'Attachment',
}: {
  documents: AdditionalDocument[];
  onChange: (documents: AdditionalDocument[]) => void;
  title?: string;
  /** What each document is, for the scan's file name and the controls' accessible names. */
  documentType?: string;
}) {
  const [error, setError] = useState('');
  const review = useScanReview(documentType);
  const take = async (files: File[], capture: 'upload' | 'scan') => {
    const added: AdditionalDocument[] = [];
    const problems: string[] = [];
    for (const file of files) {
      const { document, problem } = await holdDocument(file, documentType, undefined, capture);
      if (document) added.push(document);
      if (problem) problems.push(`${file.name}: ${problem}`);
    }
    setError(problems.join(' '));
    if (added.length > 0) onChange([...documents, ...added]);
  };
  return (
    <Card className="p-5 stack gap-3">
      <h3 className="title title-sm">{title}</h3>
      {/* The drop zone: files can be dragged onto it, or added with the buttons (Upload Document, Initiate Scan). */}
      <UploadDropZone title="Upload or Scan Attachments" hint="Drag and drop files here, or use the buttons to add files." onDropFiles={(files) => void take(files, 'upload')}>
        <DocumentCaptureActions what={documentType.toLowerCase()} documentType={documentType} uploadOnWeb multiple onFile={review.stage} onUpload={(f) => void take([f], 'upload')} onUploadMany={(files) => void take(files, 'upload')} />
      </UploadDropZone>
      {/* A scan is reviewed here (Accept / Retake) before it joins the list; an uploaded file goes into the list at once. */}
      <ScanReview review={review} onAccept={(f) => void take([f], 'scan')} />
      {error && (
        <p role="alert" className="text-danger text-[length:var(--fs-caption)]">
          {error}
        </p>
      )}
      {documents.length === 0 ? (
        <p className="caption-muted">No documents uploaded yet.</p>
      ) : (
        <DocumentList documents={documents} ariaLabel={title} rich onRemove={(d) => { releaseDocument(d); onChange(documents.filter((x) => x.id !== d.id)); }} />
      )}
    </Card>
  );
}
