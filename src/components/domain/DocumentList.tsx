import { useState } from 'react';
import { Button, DOC, documentFileOf, Icon, IconButton, IMAGE, TRASH, useConfirmedRemoval } from '@vfq-it-stack/dxp-ui';
import { fileSizeLabel } from '../../lib/format';
import type { AdditionalDocument } from './additionalDocumentModel';

/** A document in a list: an uploaded one, or one the journey holds without its size (a scan of an ID, a signed CAF). */
export type ListedDocument = Omit<AdditionalDocument, 'sizeBytes'> & {
  sizeBytes?: number;
  /** A line the owner adds after the size (when it was added, for instance). */
  note?: string;
};
import { DocumentPreviewDrawer } from './DocumentPreviewDrawer';
import { ScanStatusBadge } from './ScanStatusBadge';
import { useDocumentScans } from './useDocumentScans';

/** The size line of a row: the size, then the owner's note; in brackets in the compact list. */
const sizeText = (d: ListedDocument, rich: boolean): string => {
  const text = [d.sizeBytes === undefined ? '' : fileSizeLabel(d.sizeBytes, d.pageCount), d.note ?? ''].filter(Boolean).join(' · ');
  return rich || !text ? text : `(${text})`;
};

/**
 * The one list of uploaded documents: file name, file size and a delete option on each row (asked to confirm first; none when `onRemove` is not given). With `previewable` the file
 * name is a link that opens the document in a side drawer. Each row also shows the result of the document's simulated scan, as a badge. Every capability that shows uploaded documents lists them with this.
 */
export function DocumentList<T extends ListedDocument>({
  documents,
  onRemove,
  ariaLabel,
  previewable = true,
  rich = false,
  onOpen,
  linkable,
  canRemove,
}: {
  documents: T[];
  /** Called once the delete is confirmed. Without it the rows have no delete. */
  onRemove?: (document: T) => void;
  ariaLabel: string;
  previewable?: boolean;
  /** A row with the file's type tile (picture or PDF) beside the name, and the size on a line of its own. */
  rich?: boolean;
  /** Opens a document in the caller's own viewer, in place of the side-drawer preview (the name is then always a link). */
  onOpen?: (document: T) => void;
  /** Which names are links (default: those with a held copy to show). */
  linkable?: (document: T) => boolean;
  /** Which rows have a delete (default: all, when `onRemove` is given). */
  canRemove?: (document: T) => boolean;
}) {
  const [viewing, setViewing] = useState<T | undefined>();
  const { confirmRemoval, dialog } = useConfirmedRemoval();
  const scanOf = useDocumentScans(documents);
  return (
    <>
      <ul className={rich ? 'data-rows-ruled file-list' : 'data-rows-ruled'} aria-label={ariaLabel}>
        {documents.map((d) => (
          <li key={d.id} className={rich ? 'file-row data-row value-text' : 'split-nowrap data-row value-text'}>
            <span className={rich ? 'row gap-3 min-w-0' : 'truncate'}>
              {rich && (
                <span className={/\.pdf$/i.test(d.fileName) ? 'file-tile file-tile-pdf' : 'file-tile file-tile-image'} aria-hidden="true">
                  <Icon path={/\.pdf$/i.test(d.fileName) ? DOC : IMAGE} className="icon-md" />
                </span>
              )}
              <span className={rich ? 'min-w-0 break-words' : 'min-w-0 truncate'}>
                {previewable && (linkable ? linkable(d) : onOpen ? true : Boolean(documentFileOf(d.id))) ? (
                  <Button variant="link" type="button" className={rich ? 'file-link' : 'underline text-left'} onClick={() => (onOpen ? onOpen(d) : setViewing(d))}>
                    {d.fileName}
                  </Button>
                ) : (
                  <span className="text-fg-2">{d.fileName}</span>
                )}{' '}
                <span className={rich ? 'block caption-muted' : 'caption-muted'}>{sizeText(d, rich)}</span>
              </span>
            </span>
            <span className={rich ? 'row gap-2 ml-13' : 'row gap-2'}>
              <ScanStatusBadge scan={scanOf(d.id)} />
              {onRemove && (canRemove?.(d) ?? true) && <IconButton icon={TRASH} tone="danger" label={`Remove ${d.fileName}`} onClick={() => confirmRemoval(d.fileName, () => onRemove(d))} />}
            </span>
          </li>
        ))}
      </ul>
      {dialog}
      {previewable && !onOpen && <DocumentPreviewDrawer document={viewing} onClose={() => setViewing(undefined)} />}
    </>
  );
}
