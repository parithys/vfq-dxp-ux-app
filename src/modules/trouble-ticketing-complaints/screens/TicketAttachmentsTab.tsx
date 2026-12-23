import { Button, documentFileOf } from '@vfq-it-stack/dxp-ui';
import { AttachmentsSection } from '../../../capabilities';
import type { ListedDocument } from '../../../components/domain/DocumentList';
import { formatDateTime } from '../../../lib/format';
import type { Ticket } from './ticketDetailModel';

interface Props {
  attachments: NonNullable<Ticket['attachments']>;
  terminal: boolean;
  /** The role may view the attachments but not add or remove one. */
  readOnly?: boolean;
  attach: (file: File) => void;
  /** Removes the attachment at this position. */
  remove: (index: number) => void;
}

// A ticket attachment as a document of the shared list. A file added in this session has its content in the document store under `fileId` (the name then opens it); a seeded one has none.
const documentOf = (a: Props['attachments'][number]): ListedDocument => ({
  id: a.fileId ?? `${a.name}-${a.uploadedAt}`,
  label: 'Attachment',
  fileName: a.name,
  sizeBytes: a.size,
  capture: 'upload',
  note: formatDateTime(a.uploadedAt),
});

// ATT-03.2: a file is downloaded whatever the ticket's status. Its content is held for a file added in this session; a seeded attachment has none to give.
function download(a: Props['attachments'][number]) {
  const stored = a.fileId ? documentFileOf(a.fileId) : undefined;
  if (!stored) return;
  const link = document.createElement('a');
  link.href = stored.dataUrl;
  link.download = a.name;
  link.click();
}

/**
 * The ticket's Attachments tab: the Attachments (Section) capability. What happens to a file stays the ticket's: `attach` and `remove` record it (and its audit entry),
 * any file type and size is accepted (ATT-01), one file at a time, and nothing can be added or removed on a Closed or Cancelled ticket (ATT-03).
 */
export function TicketAttachmentsTab({ attachments, terminal, readOnly = false, attach, remove }: Props) {
  const documents = attachments.map(documentOf);
  return (
    <div className="space-y-2">
      <AttachmentsSection
        bare
        documents={documents}
        documentType="Attachment"
        accept="*/*"
        multiple={false}
        readOnly={terminal || readOnly}
        onFiles={(files) => files.forEach(attach)}
        onRemove={(d) => remove(documents.findIndex((x) => x.id === d.id))}
        empty={<p className="text-secondary">No attachments.</p>}
      />
      {attachments.length > 0 && (
        <ul className="stack gap-1" aria-label="Download attachments">
          {attachments.map((a) => {
            const held = !!a.fileId && !!documentFileOf(a.fileId);
            return (
              <li key={`${a.name}-${a.uploadedAt}`}>
                <Button variant="secondary" size="sm" disabled={!held} title={held ? undefined : 'No file content is held for this attachment in the prototype'} onClick={() => download(a)}>
                  Download {a.name}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {terminal && <p className="caption-muted">Attachments are blocked on Closed/Cancelled tickets (ATT-03).</p>}
    </div>
  );
}
