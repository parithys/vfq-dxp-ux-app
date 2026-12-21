import type { ReactNode } from 'react';
import { Card, Icon } from '@vfq-it-stack/dxp-ui';
import { IC } from '../../workspace/customer360/sections/c360KitModel';
import { stripCountryCode, toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { serviceTypeLabel } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { isActionDone, isAnswered, splitParts, visibleQuestionCount } from './troubleshootingEngine';
import type { JourneyDraft, TroubleshootingRecord } from './troubleshootingTypes';

function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="divider-bottom stack gap-3 p-5">
      <div className="row gap-3">
        <Icon path={icon} className="icon-md text-secondary" />
        <h3 className="title title-sm">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: { label: string; value: string | undefined }[] }) {
  return (
    <dl className="data-rows-ruled">
      {rows.map((r) => (
        <div key={r.label} className="split-top gap-4 data-row body-text">
          <dt className="text-secondary">{r.label}</dt>
          <dd className="value-right font-semibold">{r.value ? stripCountryCode(r.value) : '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The Performed Workflow, in the ticket screen's right-hand column: what the agent did on the way to the ticket, read straight from the guide's draft - nothing is entered again. Each
 * part shows only when the agent has something in it: the issue and its classification, the service chosen, the system checks and their results, the probing questions answered, the
 * guided actions and their outcomes, and how the troubleshooting ended.
 */
export function PerformedWorkflowPanel({ record, draft, accountNumber }: { record: TroubleshootingRecord; draft: JourneyDraft; accountNumber?: string }) {
  const s = record.structured;
  const checks = draft.diagnostics.results;
  const shownQuestions = visibleQuestionCount(s.questions, draft.answers, s.decisionRules);
  const probing = s.questions.slice(0, shownQuestions).flatMap((q, i) => {
    const answer = draft.answers[String(i)];
    if (!isAnswered(q, answer)) return [];
    const value = q.parts ? splitParts(q, answer).map((v, pi) => `${q.parts?.[pi].label}: ${v}`).join(' · ') : (answer as string);
    return [{ label: q.text, value }];
  });
  const actions = s.steps.flatMap((st, i) => {
    const a = draft.actions[String(i)];
    if (!a || !isActionDone(a)) return [];
    return [{ label: st.text, value: a.status === 'Unable to Complete' && a.reason?.trim() ? `${a.status}: ${a.reason.trim()}` : a.status }];
  });
  const manual = checks.flatMap((c, i) => (draft.manualVerification[String(i)]?.trim() ? [{ label: c.check, value: draft.manualVerification[String(i)].trim() }] : []));
  const outcomeText = draft.outcome === 'Not Resolved' ? 'Not Resolved: a ticket is needed' : draft.outcome;

  return (
    <aside id="performed-workflow" className="split-pane-side split-pane-half snapshot-aside" aria-label="Performed workflow">
      <Card className="snapshot-card">
        <div className="snapshot-head">
          <span className="snapshot-head-tile" aria-hidden="true">
            <Icon path={IC.activity} className="icon-md" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="title title-md snapshot-head-title">Performed Workflow</h2>
          </div>
        </div>
        <div className="snapshot-scroll">
          <Section title="Issue Identification" icon={IC.clipboard}>
            <Rows
              rows={[
                { label: 'Issue', value: s.title },
                { label: 'Ticket Type', value: record.ticketType },
                { label: 'Sub-Issue', value: record.subIssue },
                { label: 'TT Category', value: record.ttCategory },
                { label: 'Area', value: [record.area, record.subArea].filter(Boolean).join(' / ') },
                { label: 'Interaction ID', value: draft.interactionId },
              ]}
            />
          </Section>
          {(draft.serviceType || draft.msisdn || accountNumber) && (
            <Section title="Service Selection" icon={IC.phone}>
              <Rows
                rows={[
                  { label: 'Service Type', value: draft.serviceType ? serviceTypeLabel(draft.serviceType) : undefined },
                  { label: 'MSISDN', value: draft.msisdn ? toLocalMsisdn(draft.msisdn) : undefined },
                  { label: 'Account', value: accountNumber },
                ].filter((r) => r.value)}
              />
            </Section>
          )}
          {checks.length > 0 && (
            <Section title="System Checks" icon={IC.shieldCheck}>
              <Rows rows={checks.map((c) => ({ label: c.check, value: `${c.result} · ${c.status}` }))} />
              {manual.length > 0 && (
                <>
                  <p className="caption-strong">Recorded by the Agent</p>
                  <Rows rows={manual} />
                </>
              )}
            </Section>
          )}
          {probing.length > 0 && (
            <Section title="Customer Probing" icon={IC.headset}>
              <Rows rows={probing} />
            </Section>
          )}
          {actions.length > 0 && (
            <Section title="Guided Actions" icon={IC.check}>
              <Rows rows={actions} />
            </Section>
          )}
          {outcomeText && (
            <Section title="Resolution Status" icon={IC.flag}>
              <Rows rows={[{ label: 'Outcome', value: outcomeText }, ...(draft.resolutionNotes?.trim() ? [{ label: 'Resolution Details', value: draft.resolutionNotes.trim() }] : [])]} />
            </Section>
          )}
        </div>
      </Card>
    </aside>
  );
}
