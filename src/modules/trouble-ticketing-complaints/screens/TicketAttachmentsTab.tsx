import { useRef } from 'react';
import { Button } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import type { Ticket } from './ticketDetailModel';

interface Props {
  attachments: NonNullable<Ticket['attachments']>;
  terminal: boolean;
  attach: (file: File) => void;
}

export function TicketAttachmentsTab({ attachments, terminal, attach }: Props) {
  const uploadRef = useRef<HTMLInputElement>(null);
  return (
      <div className="space-y-2">
        {attachments.length === 0 && <p className="text-secondary">No attachments.</p>}
        {attachments.length > 0 && (
          <div className="data-rows-ruled" role="list" aria-label="Attachments">
            {attachments.map((a, i) => (
              <div key={i} role="listitem" className="data-row">
                <span className="text-fg">{a.name} ({Math.round(a.size / 1024)} KB)</span>
                <span className="caption-muted">{formatDateTime(a.uploadedAt)}</span>
              </div>
            ))}
          </div>
        )}
        {terminal ? (
          <p className="caption-muted">Attachments are blocked on Closed/Cancelled tickets (ATT-03).</p>
        ) : (
          // The same upload control as the other document attachments: a secondary button over a hidden file input.
          <div className="document-slot">
            <input
              ref={uploadRef}
              type="file"
              className="sr-only"
              tabIndex={-1}
              aria-label="Upload attachment"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (file) attach(file);
              }}
            />
            <Button variant="secondary" size="sm" onClick={() => uploadRef.current?.click()}>
              Upload Documents
            </Button>
          </div>
        )}
      </div>
  );
}
