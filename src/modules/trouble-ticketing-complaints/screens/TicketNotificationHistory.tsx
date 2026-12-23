import { useEffect, useState } from 'react';
import { Badge, EmptyState } from '@vfq-it-stack/dxp-ui';
import { loadConfigFile } from '../../../engines/configEngine';
import { useEntityRecords } from '../../../services/entityHooks';
import { formatDateTime } from '../../../lib/format';
import { notificationFor, type NotificationConfig } from '../notificationConfigModel';

interface NotificationRow {
  messageId: string;
  orderId: string;
  dbTimestamp?: string;
  event?: string;
  channels?: string[];
  audiences?: string[];
  state?: string;
  smsText?: string;
}

/** BRSD NOT-04: every automatic and manual notification of the ticket, newest first, with its trigger, channel, audience and delivery state. */
export function TicketNotificationHistory({ ticketId }: { ticketId: string }) {
  const records = (useEntityRecords('osb-notifications') ?? []) as unknown as NotificationRow[];
  const [config, setConfig] = useState<NotificationConfig | null>(null);
  useEffect(() => {
    void loadConfigFile<NotificationConfig>('notification-config.json').then(setConfig, () => undefined);
  }, []);
  const rows = records.filter((r) => r.orderId === ticketId).sort((a, b) => (b.dbTimestamp ?? '').localeCompare(a.dbTimestamp ?? ''));
  return (
    <section className="stack gap-3" aria-label="Notification history">
      <h3 className="title title-sm">Notification History</h3>
      {rows.length === 0 ? (
        <EmptyState title="No Notifications Yet" message="Automatic and manual notifications for this ticket are listed here." />
      ) : (
        <ul className="data-rows-ruled">
          {rows.map((r) => (
            <li key={r.messageId} className="data-row stack gap-1">
              <div className="row-between">
                <span className="font-semibold">{(r.event && config && notificationFor(config, r.event)?.label) || r.event || 'Notification'}</span>
                <span className="caption-muted">{r.dbTimestamp ? formatDateTime(r.dbTimestamp) : ''}</span>
              </div>
              {r.smsText && <p className="caption-secondary">{r.smsText}</p>}
              <div className="wrap-loose gap-2">
                {(r.channels ?? []).map((c) => <Badge key={c} variant="outlined-red">{c}</Badge>)}
                {(r.audiences ?? []).map((a) => <Badge key={a} variant="tag-blue">{a}</Badge>)}
                {r.state && <Badge variant={r.state === 'COMPLETED' ? 'success' : 'warning'}>{r.state === 'COMPLETED' ? 'Delivered' : r.state}</Badge>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
