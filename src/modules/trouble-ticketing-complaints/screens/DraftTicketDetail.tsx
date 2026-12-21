import { useState } from 'react';
import { Badge, Button, Card, EntityMissing, Modal, TICKET, Icon, formatDateTime } from '@vfq-it-stack/dxp-ui';
import type { ReactNode } from 'react';
import { useNavigate } from '../../../lib/router';
import { useAction } from '../../../stores/hooks';
import { notificationActions } from '../../../stores/notificationSlice';
import { useEntityOps } from '../../../services/entityHooks';
import { CREATE_TICKET_PATH, storageKeyOfDraft } from '../../../workspace/support/ticketDraftModel';
import type { TicketDraftRecord } from '../../../workspace/support/ticketDraftModel';
import { TICKET_VIEW_KEY } from '../ticketDashboardModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

const DASHBOARD = '/trouble-ticketing-complaints/tickets-dashboard';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="fact-row">
      <span className="eyebrow">{label}</span>
      <span className="body-text font-semibold">{children}</span>
    </div>
  );
}

/** Sends the agent to the Draft Tickets list: the dashboard opens on that tab. */
export function goToDraftList(navigate: (to: string) => void) {
  try {
    sessionStorage.setItem(TICKET_VIEW_KEY, JSON.stringify({ tab: 'drafts' }));
  } catch {
    /* storage blocked: the dashboard opens on its own tab */
  }
  navigate(DASHBOARD);
}

/**
 * The Ticket Details page for a ticket that is still a draft: everything saved with Save and Exit, as it was left, with Continue Editing to carry on and Discard Draft (confirmed first)
 * to throw it away, which returns the agent to the Draft Tickets list.
 */
export function DraftTicketDetail({ draft, loading }: { draft?: TicketDraftRecord; loading?: boolean }) {
  const navigate = useNavigate();
  const ops = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!draft) return <EntityMissing what="draft ticket" loading={loading ?? false} backTo={DASHBOARD} backLabel="Back to tickets" />;

  const form = draft.form as {
    description?: string; actualIssue?: string; queue?: string; source?: string; ttCategory?: string; area?: string; subArea?: string; ticketType?: string;
    attachments?: { name: string; size?: number }[]; issueValues?: Record<string, string>;
  };
  const issueValues = Object.entries(form.issueValues ?? {}).filter(([, v]) => v);

  const resume = () => {
    try {
      sessionStorage.setItem(storageKeyOfDraft(draft), JSON.stringify(draft.form));
    } catch {
      /* storage blocked: the page opens from the query's own values */
    }
    navigate(CREATE_TICKET_PATH, { state: draft.context });
  };
  const discard = async () => {
    setBusy(true);
    try {
      await ops.removeRecord('ticket-drafts', 'draftId', draft.draftId);
      try {
        sessionStorage.removeItem(storageKeyOfDraft(draft));
      } catch {
        /* nothing kept */
      }
      pushToast('info', `Draft ${draft.draftId} was discarded.`);
      setConfirming(false);
      goToDraftList(navigate);
    } catch {
      pushToast('error', 'The draft could not be discarded. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="p-8 stack gap-4">
      <Card className="p-5">
        <div className="row mb-3">
          <span className="detail-icon-tile icon-tile">
            <Icon path={TICKET} className="size-[var(--size-detail-icon)]" />
          </span>
          <h1 className="title title-xl">Draft Ticket {draft.draftId}</h1>
          <Badge variant="warning">Draft</Badge>
          <span className="ml-auto row gap-2">
            <Button variant="secondary" onClick={() => goToDraftList(navigate)}>Back to Drafts</Button>
            <Button variant="secondary" onClick={() => setConfirming(true)}>Discard Draft</Button>
            <Button onClick={resume}>Continue Editing</Button>
          </span>
        </div>
        <p className="caption-secondary">Not submitted. Last saved {formatDateTime(draft.savedAt)}. Activity {draft.context.interactionId} stays recorded on the customer.</p>
      </Card>

      <Card className="p-5 stack gap-4">
        <h2 className="title title-lg">Ticket Details</h2>
        <div className="fields-2">
          <Row label="Customer">{draft.customerName}</Row>
          <Row label="Customer ID">{draft.customerId}</Row>
          <Row label="Query">{draft.issueName}</Row>
          <Row label="Service Type">{draft.serviceType}</Row>
          <Row label="Ticket Type">{form.ticketType || 'Not set'}</Row>
          <Row label="Actual Issue">{form.actualIssue || 'Not set'}</Row>
          <Row label="Source">{form.source || 'Not set'}</Row>
          <Row label="TT Category">{form.ttCategory || 'Not set'}</Row>
          <Row label="Area">{form.area || 'Not set'}</Row>
          <Row label="Sub Area">{form.subArea || 'Not set'}</Row>
          <Row label="Queue">{form.queue || 'Not set'}</Row>
          <Row label="Service MSISDNs">{draft.msisdns.length ? draft.msisdns.map((m) => <span key={m} className="block">{toLocalMsisdn(m)}</span>) : 'None'}</Row>
        </div>
        <div>
          <span className="eyebrow">Ticket Description</span>
          <p className="body-text whitespace-pre-wrap mt-1">{form.description || 'Not entered'}</p>
        </div>
        {issueValues.length > 0 && (
          <div className="fields-2">
            {issueValues.map(([k, v]) => (
              <Row key={k} label={k}>{v}</Row>
            ))}
          </div>
        )}
        <div>
          <span className="eyebrow">Attachments</span>
          {form.attachments?.length ? (
            <ul className="mt-1">
              {form.attachments.map((a) => (
                <li key={a.name} className="body-text">{a.name}</li>
              ))}
            </ul>
          ) : (
            <p className="body-text mt-1">None</p>
          )}
        </div>
      </Card>

      <Modal
        open={confirming}
        onClose={() => !busy && setConfirming(false)}
        title="Discard Draft"
        subtitle={`${draft.draftId} · ${draft.issueName}`}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>Keep Draft</Button>
            <Button onClick={() => void discard()} disabled={busy}>Discard Draft</Button>
          </div>
        }
      >
        <div className="notice-warning p-3">Discarding removes this draft and everything entered on it. This cannot be undone.</div>
      </Modal>
    </div>
  );
}
