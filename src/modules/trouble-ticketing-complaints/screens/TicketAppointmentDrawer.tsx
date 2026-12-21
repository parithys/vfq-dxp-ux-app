import { useState } from 'react';
import { Button, PhoneNumberInput, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { AppointmentBookingStep, type AppointmentBookingValue } from '../../../components/patterns/AppointmentBookingStep';
import { isValidAltPhone } from '../../../components/patterns/guidedContactModel';
import { dateShort, earliestDate, slotLabel, todayIso } from '../../../components/patterns/appointmentModel';
import { appointmentAt, slotStart } from '../appointmentModel';
import type { Appointment, WfmAppointmentConfig } from '../appointmentModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

const NEW_NUMBER = '__new__';

interface Props {
  ticketId: string;
  cfg: WfmAppointmentConfig;
  /** The appointment being moved; none when booking a new one. */
  current?: Appointment | null;
  /** The numbers the technician can call: the customer's own, the ticket's service numbers and the mobile numbers on the account. */
  contacts: string[];
  open: boolean;
  onClose: () => void;
  onBook: (input: { at: string; slot: string; contactNumber: string; notes?: string }) => Promise<unknown> | void;
  onReschedule: (input: { at: string; slot: string; contactNumber: string; notes?: string; reason: string }) => Promise<unknown> | void;
}

/**
 * Book a technician appointment, or move the one the ticket holds (BRSD TT-001-WFM-01), on the same Appointment Booking the installation journeys use: the date strip, the day's time slots (a
 * full one cannot be chosen) and, from the ticket, the number the technician calls, the reason for moving it and what the technician should know. Mounted only while open, so it starts from the
 * appointment each time.
 */
export function TicketAppointmentDrawer({ ticketId, cfg, current, contacts, open, onClose, onBook, onReschedule }: Props) {
  const moving = !!current;
  // Rescheduling opens on the booked date and slot, as the installation reschedule does.
  const [booking, setBooking] = useState<AppointmentBookingValue>(() => (current ? { date: todayIso(new Date(current.at)), timeSlot: current.slot } : {}));
  // The number is picked from the account's, or a new one is entered (a Qatar mobile number).
  const [contactChoice, setContactChoice] = useState(current?.contactNumber ?? contacts[0] ?? '');
  const [newNumber, setNewNumber] = useState('');
  const [notes, setNotes] = useState(current?.notes ?? '');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const adding = contactChoice === NEW_NUMBER;
  const contact = adding ? (isValidAltPhone(newNumber) ? newNumber : '') : contactChoice;
  const contactOptions = [...new Set([...(current?.contactNumber ? [current.contactNumber] : []), ...contacts])];
  const unchanged = !!current && booking.date === todayIso(new Date(current.at)) && booking.timeSlot === current.slot;
  // The booked date is shown selected on opening even when it is past, but a visit is never booked before the earliest the booking allows.
  const ready = !!booking.date && !!booking.timeSlot && !!contact && !unchanged && booking.date >= earliestDate() && (!moving || !!reason);

  const save = async () => {
    if (!ready || !booking.date || !booking.timeSlot) return;
    const at = appointmentAt(booking.date, slotStart(booking.timeSlot));
    if (!at) return;
    setSaving(true);
    try {
      const base = { at, slot: booking.timeSlot, contactNumber: contact, notes };
      if (moving) await onReschedule({ ...base, reason });
      else await onBook(base);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={moving ? `Reschedule Appointment - ${ticketId}` : `Book Appointment - ${ticketId}`}
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void save()} disabled={!ready || saving}>{moving ? 'Confirm New Time' : 'Book Appointment'}</Button>
        </div>
      }
    >
      {current && (
        <p className="notice-info p-3 mb-4 row gap-2">
          <span>
            Currently <strong>{dateShort(todayIso(new Date(current.at)))}, {slotLabel(current.slot)}</strong>. Pick the new date and time.
          </span>
        </p>
      )}
      <div className="stack gap-6">
        <AppointmentBookingStep value={booking} onChange={setBooking} showNotes={false} showDocuments={false} />
        <div className="row items-start gap-4">
          <div className="stack gap-3 w-72 shrink-0">
            <Select
              label="Contact Number"
              required
              value={contactChoice}
              onChange={(e) => setContactChoice(e.target.value)}
              options={[...contactOptions.map((c) => ({ value: c, label: toLocalMsisdn(c) })), { value: NEW_NUMBER, label: 'Add a New Number' }]}
            />
            {adding && (
              <PhoneNumberInput
                label="New Contact Number"
                required
                noAutoFocus
                fixedIso="QA"
                maxNationalDigits={8}
                value={newNumber}
                placeholder="55667766"
                error={newNumber && !isValidAltPhone(newNumber) ? 'Enter a valid Qatar mobile number.' : undefined}
                onChange={(e) => setNewNumber(e.target.value)}
              />
            )}
          </div>
          {moving && (
            <div className="min-w-0 flex-1">
              <Select label="Rescheduling Reason" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Select a reason" options={cfg.rescheduleReasons.map((r) => ({ value: r, label: r }))} />
            </div>
          )}
        </div>
        <Textarea label="Notes for the Technician" placeholder="Customer available after 10:00. Gate code 4471. Call before arrival." maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
    </Drawer>
  );
}
