import { Button, DocumentFileMeta, FileImagePreview, FilePagesPreview } from '@vfq-it-stack/dxp-ui';
import type { ScanReviewState } from './useScanReview';

/**
 * The scan waiting to be accepted: its picture with its size (one page), or every page side by side with a delete on each (several), and Accept, Add Page
 * (web) and Retake. Accept hands over the one file to attach: the scan, or its pages joined into one PDF. Nothing when no scan is waiting.
 */
export function ScanReview({
  review,
  onAccept,
  acceptDisabled = false,
}: {
  review: ScanReviewState;
  /** Takes the file. Answering `false` (it could not be attached) keeps the scan on screen, with the caller's error. */
  onAccept: (file: File) => void | boolean | Promise<void | boolean>;
  /** Accept is held (a document type or label is still to be chosen). */
  acceptDisabled?: boolean;
}) {
  const { pages } = review;
  if (pages.length === 0) return null;
  const several = pages.length > 1;
  const accept = async () => {
    const file = await review.document();
    if (!file) return;
    if ((await onAccept(file)) === false) return;
    review.discard();
  };
  return (
    <span className="stack gap-3 items-center text-center" aria-label="Scanned document preview">
      {several ? (
        <>
          <FilePagesPreview files={pages} onDelete={review.removePage} />
          <span className="line-fg-caption">
            Scanned document <span className="text-muted">({pages.length} pages, added as one PDF)</span>
          </span>
        </>
      ) : (
        <>
          <FileImagePreview file={pages[0]} />
          <span className="line-fg-caption">
            <DocumentFileMeta file={pages[0]} />
          </span>
        </>
      )}
      <span className="cluster justify-center">
        <Button size="sm" disabled={review.scanning || acceptDisabled} onClick={() => void accept()}>
          Accept
        </Button>
        {review.canAddPage && (
          <Button variant="secondary" size="sm" disabled={review.scanning} onClick={review.addPage}>
            {review.scanning ? 'Scanning…' : 'Add Page'}
          </Button>
        )}
        <Button variant="secondary" size="sm" disabled={review.scanning} onClick={review.retake}>
          Retake
        </Button>
      </span>
      {review.error && (
        <span role="alert" className="text-danger text-[length:var(--fs-caption)]">
          {review.error}
        </span>
      )}
    </span>
  );
}
