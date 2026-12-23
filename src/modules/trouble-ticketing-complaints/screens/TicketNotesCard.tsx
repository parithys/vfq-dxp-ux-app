import { formatDateTime } from '../../../lib/format';
import { Button, Textarea, Card } from '@vfq-it-stack/dxp-ui';
import type { Ticket } from './ticketDetailModel';
import { stripCountryCode } from '../../../components/domain/msisdnPickerModel';

interface Props {
  notes: NonNullable<Ticket['publicNotes']>;
  noteText: string;
  setNoteText: (v: string) => void;
  addNote: () => void;
  /** Why a note cannot be added now (the ticket's status), when it cannot. */
  blockedReason?: string;
}

export function TicketNotesCard({ notes, noteText, setNoteText, addNote, blockedReason }: Props) {
  return (
    <Card className="p-5">
      <h2 className="title title-lg mb-3">Notes</h2>
      {notes.length > 0 && (
        <div className="space-y-2 mb-3">
          {notes.map((n, i) => (
            <div key={i} className="row-rule pb-3">
              <p className="text-fg">{stripCountryCode(n.text)}</p>
              <p className="caption-muted">{n.author} - {formatDateTime(n.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
      {blockedReason && <p role="status" className="caption-muted">{blockedReason}</p>}
      <Textarea aria-label="Add a public note" placeholder="Add a public note…" value={noteText} onChange={(e) => setNoteText(e.target.value)} disabled={!!blockedReason} />
      <Button variant="secondary" className="mt-2" onClick={() => addNote()} disabled={!noteText.trim() || !!blockedReason}>
        Add Note
      </Button>
    </Card>
  );
}
