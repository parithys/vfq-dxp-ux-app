import { useRef } from 'react';
import { Button, Icon, CLEAR_ICON as CLOSE_ICON } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import type { Ticket } from './ticketDetailModel';

interface Props {
  attachments: NonNullable<Ticket['attachments']>;
  terminal: boolean;
  attach: (file: File) => void;
  /** Removes the attachment at this position. */
  remove: (index: number) => void;
}

export function TicketAttachmentsTab({ attachments, terminal, attach, remove }: Props) {
  const uploadRef = useRef<HTMLInputElement>(null);
  return (
      <div className="space-y-2">
        {attachments.length === 0 && <p className="text-secondary">No attachments.</p>}
        {attachments.length > 0 && (
          <div className="data-rows-ruled" role="list" aria-label="Attachments">
            {attachments.map((a, i) => (
              <div key={i} role="listitem" className="data-row">
                <span className="text-fg">{a.name} ({Math.round(a.size / 1024)} KB)</span>
                <span className="row gap-3">
                  <span className="caption-muted">{formatDateTime(a.uploadedAt)}</span>
                  {!terminal && (
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove ${a.name}`} onClick={() => remove(i)}>
                      <Icon path={CLOSE_ICON} className="icon-sm" />
                    </Button>
                  )}
                </span>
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
