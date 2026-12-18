import { useEffect, useState } from 'react';
import { DocumentCaptureActions, DOC, Icon } from '@vfq-it-stack/dxp-ui';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { UPLOAD_RULES } from '../../components/domain/documentUploadRules';
import { DocumentList } from '../../components/domain/DocumentList';
import { holdDocument, releaseDocument } from '../../components/domain/heldDocuments';
import { ScanReview } from '../../components/domain/ScanReview';
import { UploadDropZone } from '../../components/domain/UploadDropZone';
import { useScanReview } from '../../components/domain/useScanReview';
import { useDocumentScans } from '../../components/domain/useDocumentScans';
import { missingMandatoryDocuments } from './missingMandatoryDocuments';
import type { MandatoryDocument } from './missingMandatoryDocuments';

const Required = () => (
  <span className="text-[var(--field-border-error)]" aria-hidden="true">
    {' *'}
  </span>
);

/** One mandatory document type on its own card: what it is, the capture control, a scan waiting to be accepted, or the document once it is in. */
function MandatoryCard({
  type,
  held,
  error,
  onTake,
  onRemove,
}: {
  type: MandatoryDocument;
  held: AdditionalDocument | undefined;
  error: string | undefined;
  onTake: (file: File, capture: 'upload' | 'scan') => void;
  onRemove: (document: AdditionalDocument) => void;
}) {
  const review = useScanReview(type.label);
  return (
    <div className="upload-section row items-start p-4">
      <span className="detail-icon-tile icon-tile">
        <Icon path={DOC} className="size-[var(--size-detail-icon)]" />
      </span>
      <span className="stack gap-3 min-w-0 flex-1">
        <span className="min-w-0">
          <span className="block title title-sm font-semibold">
            {type.label}
            <Required />
          </span>
          {!held && !review.staged && (
            <span className="block caption-muted">
              {UPLOAD_RULES.supporting.formatsLabel}, up to {UPLOAD_RULES.supporting.maxLabel}
            </span>
          )}
        </span>
        {held ? (
          <DocumentList documents={[held]} ariaLabel={type.label} rich onRemove={onRemove} />
        ) : review.staged ? (
          <ScanReview review={review} onAccept={(f) => onTake(f, 'scan')} />
        ) : (
          <span className="cluster dropzone-actions">
            <DocumentCaptureActions what={type.label.toLowerCase()} documentType={type.label} uploadOnWeb onFile={review.stage} onUpload={(f) => onTake(f, 'upload')} />
          </span>
        )}
        {error && (
          <span role="alert" className="text-danger text-[length:var(--fs-caption)]">
            {error}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * Additional Documents: the documents an order needs besides its forms, on two kinds of card.
 *  - Mandatory Documents: one card for each requested document type, each needing its own document.
 *  - Other Documents: one separate card that takes any number of further documents.
 * `documents` holds both; a mandatory document is the one carrying that type's `requirementId`. A scan is shown first, to Accept or Retake; an upload is attached at once.
 */
export function AdditionalDocuments({
  mandatory,
  documents,
  onChange,
  otherLabel = 'Other Documents',
  onCompleteChange,
}: {
  mandatory: MandatoryDocument[];
  documents: AdditionalDocument[];
  onChange: (documents: AdditionalDocument[]) => void;
  otherLabel?: string;
  /** Tells the journey whether every mandatory document is in, so it can hold Continue until then. */
  onCompleteChange?: (complete: boolean) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const otherReview = useScanReview(otherLabel);
  const requested = new Set(mandatory.map((m) => m.id));
  const others = documents.filter((d) => !d.requirementId || !requested.has(d.requirementId));
  const scanOf = useDocumentScans(documents);
  const missing = missingMandatoryDocuments(mandatory, documents, (d) => scanOf(d.id)?.status === 'Failed').length;
  useEffect(() => onCompleteChange?.(missing === 0), [missing, onCompleteChange]);

  const takeMandatory = async (m: MandatoryDocument, file: File, capture: 'upload' | 'scan') => {
    const { document, problem } = await holdDocument(file, m.label, m.id, capture);
    setErrors((e) => ({ ...e, [m.id]: problem ?? '' }));
    if (!document) return;
    const prior = documents.find((d) => d.requirementId === m.id);
    if (prior) releaseDocument(prior);
    onChange([...documents.filter((d) => d.requirementId !== m.id), document]);
  };
  const takeOthers = async (files: File[], capture: 'upload' | 'scan') => {
    const added: AdditionalDocument[] = [];
    const problems: string[] = [];
    for (const file of files) {
      const { document, problem } = await holdDocument(file, otherLabel, undefined, capture);
      if (document) added.push(document);
      if (problem) problems.push(`${file.name}: ${problem}`);
    }
    setErrors((e) => ({ ...e, other: problems.join(' ') }));
    if (added.length > 0) onChange([...documents, ...added]);
  };

  return (
    <div className="stack gap-6">
      {mandatory.length > 0 && (
        <section aria-label="Mandatory Documents" className="stack gap-3">
          <h3 className="title title-sm">Mandatory Documents</h3>
          <div className="fields-2">
            {mandatory.map((m) => (
              <MandatoryCard
                key={m.id}
                type={m}
                held={documents.find((d) => d.requirementId === m.id)}
                error={errors[m.id]}
                onTake={(file, capture) => void takeMandatory(m, file, capture)}
                onRemove={(held) => { releaseDocument(held); onChange(documents.filter((d) => d.id !== held.id)); }}
              />
            ))}
          </div>
        </section>
      )}
      <section aria-label={otherLabel} className="upload-section p-4 stack gap-3">
        <h3 className="title title-sm font-semibold">{otherLabel}</h3>
        <UploadDropZone
          title="Upload or Scan Documents"
          hint="Drag and drop files here, or use the buttons to add files."
          note={`${UPLOAD_RULES.supporting.formatsLabel}, up to ${UPLOAD_RULES.supporting.maxLabel} each.`}
          onDropFiles={(files) => void takeOthers(files, 'upload')}
        >
          <DocumentCaptureActions what="other document" documentType={otherLabel} uploadOnWeb multiple onFile={otherReview.stage} onUpload={(f) => void takeOthers([f], 'upload')} onUploadMany={(files) => void takeOthers(files, 'upload')} />
        </UploadDropZone>
        <ScanReview review={otherReview} onAccept={(f) => void takeOthers([f], 'scan')} />
        {errors.other && (
          <p role="alert" className="text-danger text-[length:var(--fs-caption)]">
            {errors.other}
          </p>
        )}
        {others.length > 0 && (
          <DocumentList documents={others} ariaLabel={otherLabel} rich onRemove={(d) => { releaseDocument(d); onChange(documents.filter((x) => x.id !== d.id)); }} />
        )}
      </section>
    </div>
  );
}
