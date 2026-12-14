import { useState } from 'react';
import { Badge, Button, DocumentCaptureActions, IconButton, TRASH, documentFileOf, useConfirmedRemoval } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { formatDateTime } from '../../../lib/format';
import { blobUrlOf } from '../../../components/domain/AdditionalDocumentsUpload';
import type { Ticket } from './ticketDetailModel';

interface Props {
  attachments: NonNullable<Ticket['attachments']>;
  terminal: boolean;
  attach: (file: File) => void;
  /** Removes the attachment at this position. */
  remove: (index: number) => void;
}

const sizeLabel = (bytes: number): string => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export function TicketAttachmentsTab({ attachments, terminal, attach, remove }: Props) {
  const [viewing, setViewing] = useState<{ name: string; dataUrl: string } | undefined>();
  const { confirmRemoval, dialog } = useConfirmedRemoval();
  return (
    <div className="space-y-2">
      {attachments.length === 0 && <p className="text-secondary">No attachments.</p>}
      {attachments.length > 0 && (
        <ul className="data-rows-ruled" aria-label="Attachments">
          {attachments.map((a, i) => {
            // An attachment added in this session opens in a drawer, as an uploaded document does elsewhere; a seeded one has no content to show.
            const dataUrl = a.fileId ? documentFileOf(a.fileId)?.dataUrl : undefined;
            return (
              <li key={`${a.name}-${a.uploadedAt}`} className="split-nowrap data-row value-text">
                <span className="truncate">
                  {dataUrl ? (
                    <Button variant="link" type="button" className="underline text-left" onClick={() => setViewing({ name: a.name, dataUrl })}>{a.name}</Button>
                  ) : (
                    <span className="text-fg-2">{a.name}</span>
                  )}{' '}
                  <span className="caption-muted">({sizeLabel(a.size)}, {formatDateTime(a.uploadedAt)})</span>
                </span>
                <span className="row gap-2">
                  {a.scan && <Badge variant="success">Scan {a.scan.toLowerCase()}</Badge>}
                  {!terminal && <IconButton icon={TRASH} tone="danger" label={`Remove ${a.name}`} onClick={() => confirmRemoval(a.name, () => remove(i))} />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {terminal ? (
        <p className="caption-muted">Attachments are blocked on Closed/Cancelled tickets (ATT-03).</p>
      ) : (
        // The same control as the other document attachments: Initiate Scan (the desk scanner) beside Upload Document on the web, Open Camera and Upload Document on a tablet.
        <div className="document-slot">
          <DocumentCaptureActions what="attachment" documentType="Attachment" hasDocument={false} uploadOnWeb accept="*/*" onFile={attach} />
        </div>
      )}
      {dialog}
      <Drawer open={Boolean(viewing)} onClose={() => setViewing(undefined)} title={viewing?.name ?? 'Attachment'}>
        {viewing && /^data:application\/pdf/.test(viewing.dataUrl) && <iframe title={viewing.name} src={blobUrlOf(viewing.dataUrl)} className="h-[70vh] w-full panel-soft" />}
        {viewing && /^data:image\//.test(viewing.dataUrl) && <img src={viewing.dataUrl} alt={viewing.name} className="mx-auto max-w-full panel-soft" />}
        {viewing && !/^data:(application\/pdf|image\/)/.test(viewing.dataUrl) && (
          <p className="body-text">This file type cannot be previewed. <a className="link" href={viewing.dataUrl} download={viewing.name}>Download {viewing.name}</a></p>
        )}
      </Drawer>
    </div>
  );
}
