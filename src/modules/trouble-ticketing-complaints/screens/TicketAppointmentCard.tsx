import { useState } from 'react';
import { EmptyState, Badge, Button, Card, Icon, REFRESH, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import type { BadgeVariant } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { canBookAppointment, describeVisit, isActiveAppointment, takesAppointments } from '../appointmentModel';
import type { AppointmentStatus, WfmAppointmentConfig } from '../appointmentModel';
import type { Ticket } from './ticketDetailModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

const STATUS_BADGE: Record<AppointmentStatus, BadgeVariant> = { Booked: 'info', Rescheduled: 'warning', Completed: 'success', 'Needs Other Team': 'danger', Cancelled: 'filled-neutral' };

interface Props {
  ticket: Ticket;
  cfg: WfmAppointmentConfig;
  canAct: boolean;
  openAppointment: () => void;
  /** Cancel the appointment, with the reason (and a comment). */
  cancelAppointment: (input: { reason: string; comment?: string }) => Promise<unknown> | void;
  refresh: () => void;
}

// A labelled value: the small label above, the value under it.
const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="fact-row">
    <span className="eyebrow">{label}</span>
    <span className="body-text">{children}</span>
  </div>
);

/**
 * The ticket's technician (WFM) appointment (BRSD TT-001-WFM-01): when the visit is, who booked it, what WFM has sent back, with Book / Reschedule and a refresh from WFM. A ticket of a
 * service type that takes no appointments, and has none, says so.
 */
export function TicketAppointmentCard({ ticket, cfg, canAct, openAppointment, cancelAppointment, refresh }: Props) {
  const a = ticket.appointment;
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  if (!a && !takesAppointments(ticket, cfg)) return <EmptyState compact message="This service type does not take technician appointments." />;
  const active = isActiveAppointment(a);
  const last = a?.history.at(-1);
  return (
    <Card className="p-5" aria-label="Technician appointment">
      <div className="stack gap-3 mb-3">
        {/* Refresh from WFM is an icon at the top right; the actions on the appointment sit under the title. */}
        <div className="row-between gap-3">
          <h2 className="title title-md">Technician Appointment</h2>
          {a && canAct && (
            <Button variant="secondary" size="icon" type="button" aria-label="Refresh From WFM" title="Refresh From WFM" className="btn-icon-bordered text-fg size-9" onClick={refresh}>
              <Icon path={REFRESH} className="icon-sm" />
            </Button>
          )}
        </div>
      </div>
      {!a ? (
        <div className="stack gap-3">
          <p className="caption-secondary">No technician visit is booked for this ticket.</p>
          {canAct && canBookAppointment(ticket, cfg) && <Button size="sm" onClick={openAppointment}>Book Technician Appointment</Button>}
        </div>
      ) : (
        <div className="stack gap-4">
          {/* The visit itself: when it is and where it stands. */}
          <div className="appt-summary">
            <div className="stack gap-1 min-w-0 flex-1">
              <span className="eyebrow">Date &amp; Slot</span>
              <span className="title title-md">{describeVisit(a)}</span>
              <span className="caption-secondary">Appointment {a.appointmentId}</span>
            </div>
            <Badge variant={STATUS_BADGE[a.status]} className="shrink-0">{a.status}</Badge>
          </div>
          <div className="appt-facts">
            <Fact label="Contact Number">{a.contactNumber ? toLocalMsisdn(a.contactNumber) : <span className="text-muted italic">None</span>}</Fact>
            <Fact label="Booked By">
              <span className="font-medium">{a.bookedBy}</span>
              <span className="caption-secondary block">{a.source === 'System' ? `Automatically${a.trigger ? ` - ${a.trigger}` : ''}` : 'Agent'} · {formatDateTime(a.bookedAt)}</span>
            </Fact>
            {a.notes && <Fact label="Notes for the Technician">{a.notes}</Fact>}
            {a.cancellation && (
              <Fact label="Cancellation Reason">
                {a.cancellation.reason}
                {a.cancellation.comment ? <span className="caption-secondary block">{a.cancellation.comment}</span> : null}
                <span className="caption-secondary block">{a.cancellation.by} · {formatDateTime(a.cancellation.at)}</span>
              </Fact>
            )}
            {last && (
              <Fact label="Rescheduling Reason & Comment">
                {last.reason}
                {last.comment ? <span className="caption-secondary block">{last.comment}</span> : null}
              </Fact>
            )}
          </div>
          {a.wfm && (
            <div className="stack gap-3 divider-top pt-3">
              <span className="eyebrow">From WFM</span>
              <div className="appt-facts">
                {a.wfm.activityStatus && <Fact label="WFM Activity Status">{a.wfm.activityStatus}</Fact>}
                {a.wfm.resolutionAt && <Fact label="Resolution Date & Time">{formatDateTime(a.wfm.resolutionAt)}</Fact>}
                {a.wfm.handoffReason && <Fact label="Other Team Needed">{a.wfm.handoffReason}</Fact>}
                {a.wfm.customerIssue && <Fact label="WFM Customer Issue">{a.wfm.customerIssue}</Fact>}
                {a.wfm.resolutionDescription && <Fact label="WFM Resolution Description">{a.wfm.resolutionDescription}</Fact>}
                {a.wfm.supervisorComment && <Fact label="WFM Supervisor Comment">{a.wfm.supervisorComment}</Fact>}
              </div>
            </div>
          )}
          <p className="caption-secondary">Last refreshed from WFM: {a.syncedAt ? formatDateTime(a.syncedAt) : 'Not Yet'}</p>
          {/* A cancelled or finished visit leaves the ticket free for another. */}
          {canAct && canBookAppointment(ticket, cfg) && <Button size="sm" onClick={openAppointment}>Book Technician Appointment</Button>}
        </div>
      )}
      {/* The actions sit at the foot of the card, as on the Scheduled Follow-Up. */}
      {a && active && canAct && (
        <div className="card-foot wrap-loose gap-2">
          <Button variant="secondary" size="sm" onClick={openAppointment}>Reschedule</Button>
          <Button variant="secondary" size="sm" onClick={() => setCancelling(true)}>Cancel Appointment</Button>
        </div>
      )}
      {/* Cancelling is asked for in the side drawer, like every other change to the ticket. */}
      <Drawer
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel Appointment"
        subtitle={a?.appointmentId}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setCancelling(false)}>Keep Appointment</Button>
            <Button
              disabled={!reason}
              onClick={() => {
                void Promise.resolve(cancelAppointment({ reason, comment })).then(() => {
                  setCancelling(false);
                  setReason('');
                  setComment('');
                });
              }}
            >
              Cancel Appointment
            </Button>
          </div>
        }
      >
        <div className="stack gap-4">
          {a && (
            <p className="notice-info p-3">
              Appointment: <strong>{describeVisit(a)}</strong>
            </p>
          )}
          <Select label="Cancellation Reason" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Select a reason" options={cfg.cancelReasons.map((r) => ({ value: r, label: r }))} />
          <Textarea label="Comment (Optional)" maxLength={200} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
      </Drawer>
    </Card>
  );
}
