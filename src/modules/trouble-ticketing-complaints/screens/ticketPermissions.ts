import { useAppSelector } from '../../../stores/hooks';
import { canPerformFeature } from '../../../engines/personaEngine';
import { CURRENT_AGENT } from './ticketDetailActions';

/** Changing a ticket (assign, escalate, cancel, complete, close, reopen, edit a field) needs the ticket detail at Create or above; a View grant reads it only. */
export const canChangeTicketAs = (personaId: string): boolean => canPerformFeature(personaId, 'tickets.detail-view', 'Create');

export const useCanChangeTicket = (): boolean => canChangeTicketAs(useAppSelector((s) => s.persona.activePersonaId));

/** Ticket details are edited by the ticket's current owner only; an unassigned ticket, or one owned by someone else, is read-only (the signed-in agent is "Current Agent" on the records). */
export const isTicketOwner = (ticket: { assignedTo?: string | null }): boolean => !!ticket.assignedTo && ticket.assignedTo === CURRENT_AGENT;
