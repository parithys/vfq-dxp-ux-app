import { useEffect, useRef, useState } from 'react';
import { ARROW_RIGHT, Button, Card, Icon, MONITOR_ICON, PERSON, SEARCH } from '@vfq-it-stack/dxp-ui';
import { IC } from '../../workspace/customer360/sections/c360KitModel';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { AccountMsisdnDrawer } from './AccountMsisdnDrawer';
import { AnswerPicker, SourceDetails } from './TroubleshootingSections';
import { actionOutcomesFor, answerOptionsFor, isActionDone, isAnswered, joinParts, splitParts, visibleActionCount, visibleQuestionCount, probingComplete } from './troubleshootingEngine';
import type { AnswerContext } from './troubleshootingEngine';
import type { ActionRecord, ActionStatus, DecisionOutcome, DecisionRule, GuidedAction, ProbingQuestion } from './troubleshootingTypes';

/** What the agent records once a "Verify ..." probe is Verified: the probe's subject, as a field label ("Verify balance before credit was missing." -> "Balance before credit was missing"). */
const verifiedLabel = (text: string): string => {
  const rest = text.trim().replace(/^verify\s+/i, '').replace(/[.:\s]+$/, '');
  const subject = /^if\s/i.test(rest) ? `whether ${rest.slice(3)}` : rest;
  return subject.charAt(0).toUpperCase() + subject.slice(1);
};

/**
 * A probing question that has a "how to ask" prompt starting "Ask the customer ..." is shown the way the agent says it: tagged "Ask the customer", what to ask in bold
 * ("whether data is slow or not working at all" -> "Whether data is slow or not working at all?"), then the source's own question in plain text. Any other prompt, or none, leaves the question as it is.
 */
const askedAs = (prompt: string | undefined): string | undefined => {
  const rest = prompt?.match(/^Ask the customer\s+(.+?)\.?$/i)?.[1];
  if (!rest) return undefined;
  const sentence = rest.charAt(0).toUpperCase() + rest.slice(1);
  return /^(whether|what|which|when|how|if|where|who|why)\b/i.test(rest) ? `${sentence}?` : `${sentence}.`;
};

/** What a question asks the customer for, and an example of the answer: the composer's placeholder is worded for the question on screen. First match wins; none leaves the generic wording. */
const ANSWER_HINTS: { when: RegExp; what: string; example: string }[] = [
  { when: /error|announcement|message/i, what: 'the message', example: 'Service unavailable' },
  { when: /\b(date|when|time|timestamp)\b/i, what: 'the date or time', example: '21/12/2026' },
  { when: /\b(balance|amount|value|charges?|credit|qar|price|paid)\b/i, what: 'the amount', example: 'QAR 25' },
  { when: /\b(location|where|area)\b/i, what: 'the location', example: 'Doha, West Bay' },
  { when: /\bhow (many|much)\b/i, what: 'the figure', example: '2' },
  { when: /\b(which|what)\b.*\b(plan|bundle|add-?on|product|offer|pass|app)\b/i, what: 'the name', example: 'Red 150' },
];
const GENERIC_ANSWER = "Type the customer's answer";
const answerPlaceholder = (text: string): string => {
  // A long line is an instruction rather than a question for the customer: no example is guessed for it.
  const hint = text.length <= 90 ? ANSWER_HINTS.find((h) => h.when.test(text)) : undefined;
  return hint ? `Type ${hint.what} (e.g. ${hint.example})` : GENERIC_ANSWER;
};

/** A question that asks for one of the customer's numbers ("Which MSISDN ...?"): the same wording that makes the customer's numbers its answers. */
const asksForMsisdn = (q: ProbingQuestion): boolean => !q.parts && !q.options?.length && /^which\s+msisdn\b/i.test(q.text.trim());

/** What the agent said, as the reply line of a finished turn. */
const replyOf = (a: ActionRecord): string => (a.reason?.trim() ? `${a.status}: ${a.reason.trim()}` : a.status);

/**
 * Customer Probing and Guided Actions as one prompt-based conversation: the system puts one step to the agent at a time - first the probing questions, each with its
 * predefined answers, then, automatically once the required probing is done, the guided actions the probing leads to. The agent answers in the composer at the bottom - types the
 * answer, or taps a suggested one - and the answer appears on the right under the question, where Undo takes back the latest one. The questions, their options, the decision rules (a redirect answer ends the probing, a focus hint on an action) and the actions are
 * the guide's own; only how they are presented is one thread with one progress.
 */
export function GuidedConversationPanel({
  questions,
  steps,
  answers,
  actions,
  rules,
  focus,
  redirects,
  context,
  accountLines,
  presentNumber,
  onAnswer,
  onAction,
  onRedirect,
  onCheck,
  ownerOf,
  askOf,
}: {
  questions: ProbingQuestion[];
  steps: GuidedAction[];
  answers: Record<string, string>;
  actions: Record<string, ActionRecord>;
  rules: DecisionRule[];
  focus: Map<number, string>;
  redirects: Extract<DecisionOutcome, { kind: 'redirect' }>[];
  /** What the customer's records offer as answers to a question about their numbers or billing profiles. */
  context: AnswerContext;
  /** Every line on the customer's account: Others on a question that asks for an MSISDN lets the agent choose any of them. */
  accountLines: { identifier: string; tab: string }[];
  /** The number the customer is on (at the counter, or calling): it is the default answer to a question asking for an MSISDN. */
  presentNumber?: string;
  onAnswer: (index: number, value: string) => void;
  onAction: (index: number, value: ActionRecord | undefined) => void;
  onRedirect: (ticketType: string) => void;
  /** Opens the customer's account beside the guide for this action. */
  onCheck: (index: number) => void;
  /** Who performs the action, when that is on record (an action with none is shown as the Agent's): the Check is for the agent's actions. */
  ownerOf: (actionText: string) => 'Agent' | 'Customer' | undefined;
  /** How to ask the customer (or what to do) for a question or action, when that is on record; none is shown otherwise. */
  askOf: (text: string) => string | undefined;
}) {
  // The question whose Others opened the account's MSISDN drawer.
  const [pickingFor, setPickingFor] = useState<number | undefined>();
  // The answered question the agent is changing: the composer is for it until the new answer is sent or the change is cancelled.
  const [editing, setEditing] = useState<number | undefined>();
  // What the agent is typing in the composer.
  const [text, setText] = useState('');
  // A "Verify ..." probe answered Verified waits for what was verified: the question it asks, kept only while nothing else has been answered or undone.
  // A guided action marked Completed waits for its result, on the same terms.
  const [completing, setCompleting] = useState<{ index: number; at: string } | undefined>();
  const [verifying, setVerifying] = useState<{ index: number; at: string } | undefined>();
  const shownQuestions = visibleQuestionCount(questions, answers, rules);
  // A question that asks for an MSISDN starts with the number the customer is on, when it is one of the answers offered (a number not on the account is not selected for the agent).
  // Once per question: if the agent changes or clears it, it is theirs.
  const autoFilled = useRef(new Set<number>());
  useEffect(() => {
    if (!presentNumber) return;
    questions.slice(0, shownQuestions).forEach((q, i) => {
      if (autoFilled.current.has(i) || !asksForMsisdn(q) || answers[String(i)]) return;
      const option = answerOptionsFor(q, context).find((o) => sameNumber(o, presentNumber));
      if (!option) return;
      autoFilled.current.add(i);
      onAnswer(i, option);
    });
  }, [presentNumber, questions, shownQuestions, answers, context, onAnswer]);
  const probingDone = probingComplete(questions, answers, rules);
  const shownActions = visibleActionCount(steps, actions, probingDone);

  // The step waiting for the agent: the first question shown and not answered, else (probing done) the first action without its outcome.
  const currentQuestion = questions.slice(0, shownQuestions).findIndex((q, i) => !isAnswered(q, answers[String(i)]));
  const currentAction = probingDone ? steps.slice(0, shownActions).findIndex((_, i) => !isActionDone(actions[String(i)])) : -1;
  // The latest finished step: the one Undo takes back.
  const finishedKeys = [
    ...questions.slice(0, shownQuestions).flatMap((q, i) => (isAnswered(q, answers[String(i)]) ? [`q${i}`] : [])),
    ...steps.slice(0, shownActions).flatMap((_, i) => (isActionDone(actions[String(i)]) ? [`a${i}`] : [])),
  ];
  const lastKey = finishedKeys[finishedKeys.length - 1];
  // The question the composer is for: the answered one being changed, else the one waiting for an answer.
  const activeQuestion = editing !== undefined && editing < shownQuestions ? editing : currentQuestion;
  const send = (i: number, value: string) => {
    onAnswer(i, value);
    setEditing(undefined);
  };
  // The newest question or answer is always brought into view: when a step is answered, undone or the next one appears, the conversation scrolls to its latest end (clear of the composer).
  const convoRef = useRef<HTMLDivElement>(null);
  const seen = useRef<string | undefined>(undefined);
  const progress = `${shownQuestions}|${shownActions}|${finishedKeys.length}`;
  useEffect(() => {
    if (seen.current === undefined) {
      seen.current = progress;
      return;
    }
    if (seen.current === progress) return;
    seen.current = progress;
    const last = convoRef.current?.lastElementChild;
    if (last && 'scrollIntoView' in last) (last as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [progress]);
  const undo = (key: string) => {
    const i = Number(key.slice(1));
    if (key.startsWith('q')) send(i, '');
    else onAction(i, undefined);
    setText('');
  };

  // A turn: an avatar, then its card. The avatar is the system's (a headset) for a question; for an action it is the owner of the action - the Agent (a monitor) or the Customer (a person) -
  // in the owner's colour, named for assistive technology and on hover.
  const turn = (children: React.ReactNode, owner?: 'Agent' | 'Customer', tag?: { label: string; step: number }) => (
    <div className="row-start">
      {owner ? (
        <span className={owner === 'Agent' ? 'convo-avatar convo-avatar-agent' : 'convo-avatar convo-avatar-customer'} role="img" aria-label={`${owner}'s action`} title={`${owner}'s action`}>
          <Icon path={owner === 'Agent' ? MONITOR_ICON : PERSON} className="icon-sm" />
        </span>
      ) : (
        <span className="convo-avatar" aria-hidden="true">
          <Icon path={IC.headset} className="icon-sm" />
        </span>
      )}
      <div className="convo-bubble">
        <div className="convo-body">
          {tag && (
            <div className="row-between">
              <span className="convo-tag">
                {tag.label}
              </span>
              <span className="caption-secondary">Step {tag.step}</span>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
  // The agent's answer: on the right, under the question it answers, in the look of a chosen answer card; Undo (the latest answer only) takes it back.
  // Any answer to a question can be changed: the composer returns to that question (a question answered in parts is reopened instead, which clears it). A change that alters the flow
  // loads the flow afresh from that answer; the later answers and actions of the replaced flow are cleared.
  const reply = (key: string, value: string) => {
    const qIndex = key.startsWith('q') ? Number(key.slice(1)) : -1;
    const changing = qIndex >= 0 && editing === qIndex;
    return (
      <div className="convo-reply">
        <div className="convo-answer-bubble">{value}</div>
        {qIndex >= 0 && !changing && (
          <Button
            variant="link"
            className="link"
            onClick={() => {
              setText('');
              if (questions[qIndex].parts) send(qIndex, '');
              else setEditing(qIndex);
            }}
          >
            Change
          </Button>
        )}
        {changing && <span className="caption-secondary">Changing…</span>}
        {key === lastKey && (
          <Button variant="link" className="link" onClick={() => undo(key)}>
            Undo
          </Button>
        )}
      </div>
    );
  };

  // The composer: type the answer and press Enter, or tap a suggested one on the right. For a question that asks for a number, Others opens the account's numbers.
  const composerFor = (): { selected?: string; label?: string; placeholder: string; suggestions: string[]; submit: (v: string) => void; suggest?: (o: string) => void; others?: () => void } | undefined => {
    const qi = activeQuestion;
    if (qi >= 0) {
      const q = questions[qi];
      if (q.parts) {
        // A compound question: what is typed fills the first part still unanswered; the parts' own options are the suggestions.
        const values = splitParts(q, answers[String(qi)]);
        const at = values.findIndex((v) => !v);
        const part = q.parts[at < 0 ? 0 : at];
        return {
          placeholder: `Type the customer's answer for ${part.label}`,
          suggestions: part.options,
          submit: (v) => send(qi, joinParts(q, q.parts!.map((_, pi) => (pi === (at < 0 ? 0 : at) ? v.trim().replace(/;/g, ',') : values[pi] ?? '')))),
          suggest: (o) => send(qi, joinParts(q, q.parts!.map((_, pi) => (pi === (at < 0 ? 0 : at) ? o : values[pi] ?? '')))),
        };
      }
      const options = answerOptionsFor(q, context);
      const verifyLabel = /^verify\b/i.test(q.text.trim()) ? verifiedLabel(q.text) : undefined;
      // Verified opens the question to answer (the field takes the subject); Could not verify records itself.
      if (verifyLabel && verifying?.index === qi && verifying.at === progress)
        return {
          label: verifyLabel,
          selected: 'Verified',
          placeholder: answerPlaceholder(verifyLabel),
          suggestions: options,
          // Verified again takes it back to the plain choice.
          suggest: (o) => (o === 'Verified' ? setVerifying(undefined) : send(qi, o)),
          submit: (v) => send(qi, v.trim().replace(/;/g, ',')),
        };
      return {
        selected: editing === qi ? answers[String(qi)] : undefined,
        placeholder: answerPlaceholder(q.text),
        suggestions: options,
        submit: (v) => (verifyLabel && v.trim().toLowerCase() === 'verified' ? setVerifying({ index: qi, at: progress }) : send(qi, v.trim().replace(/;/g, ','))),
        suggest: verifyLabel ? (o) => (o === 'Verified' ? setVerifying({ index: qi, at: progress }) : send(qi, o)) : undefined,
        others: asksForMsisdn(q) ? () => setPickingFor(qi) : undefined,
      };
    }
    if (currentAction >= 0) {
      const action = steps[currentAction];
      // The outcomes are worded for the step; each records one of the three. The first (Completed) opens the follow-up for the agent's result; the others record themselves.
      const outcomes = actionOutcomesFor(action.text);
      const done = outcomes[0].label;
      const record = (label: string) => {
        const o = outcomes.find((x) => x.label === label);
        if (o) onAction(currentAction, { status: o.status, reason: undefined });
      };
      if (completing?.index === currentAction && completing.at === progress)
        return {
          label: `Result of: ${action.text.length > 90 ? `${action.text.slice(0, 90).trim()}…` : action.text}`,
          selected: done,
          placeholder: answerPlaceholder(action.text) === GENERIC_ANSWER ? 'Type the result' : answerPlaceholder(action.text),
          suggestions: outcomes.map((o) => o.label),
          // The first outcome again takes it back to the plain choice.
          suggest: (o) => (o === done ? setCompleting(undefined) : record(o)),
          submit: (v) => onAction(currentAction, { status: 'Completed', reason: v.trim() }),
        };
      // Any outcome can also be typed: its wording (or its plain name) picks it (the first asks for its result); anything else is the agent's own result, recorded as Completed with what was typed.
      return {
        placeholder: 'Choose the outcome or type the result',
        suggestions: outcomes.map((o) => o.label),
        suggest: (o) => (o === done ? setCompleting({ index: currentAction, at: progress }) : record(o)),
        submit: (v) => {
          const typed = v.trim().toLowerCase();
          const named = outcomes.find((o) => o.label.toLowerCase() === typed || o.status.toLowerCase() === typed);
          if (named?.status === 'Completed') setCompleting({ index: currentAction, at: progress });
          else if (named) onAction(currentAction, { status: named.status, reason: undefined });
          else onAction(currentAction, { status: 'Completed', reason: v.trim() });
        },
      };
    }
    return undefined;
  };
  const composer = composerFor();

  return (
    <Card className="convo-card p-5">
      <div className="convo-head">
        <h2 className="title title-sm">Guided Troubleshooting</h2>
      </div>

      <div className="convo" ref={convoRef}>
        {questions.length === 0 && turn(<p className="body-text">This guide has no probing questions in the source.</p>)}
        {questions.slice(0, shownQuestions).map((q, i) => {
          const answer = answers[String(i)];
          const finished = isAnswered(q, answer);
          const asked = askedAs(askOf(q.text));
          return (
            <div key={`q${i}`} className="stack gap-2">
              {turn(
                <div className="stack gap-3">
                  {asked ? (
                    <>
                      <p className="body-text">{asked}</p>
                      <p className="body-text convo-plain">{q.text}</p>
                    </>
                  ) : (
                    <>
                      <p className="body-text">{q.text}</p>
                      {askOf(q.text) && <p className="caption-secondary">{askOf(q.text)}</p>}
                    </>
                  )}
                  {q.details.length > 0 && <SourceDetails details={q.details} />}
                  {q.parts && !finished && (
                    <div className="stack gap-3">
                      {q.parts.map((p, pi) => {
                        const values = splitParts(q, answer);
                        return (
                          <div key={p.label} className="stack gap-2">
                            <p className="caption-secondary">{p.label}</p>
                            <AnswerPicker
                              label={`${q.text} - ${p.label}`}
                              options={p.options}
                              answer={values[pi] || undefined}
                              onAnswer={(v) =>
                                onAnswer(
                                  i,
                                  joinParts(
                                    q,
                                    values.map((x, xi) => (xi === pi ? v : x)),
                                  ),
                                )
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>,
                undefined,
                { label: asked ? 'Ask the customer' : 'Customer Probing', step: i + 1 },
              )}
              {finished && reply(`q${i}`, q.parts ? splitParts(q, answer).join(' · ') : (answer as string))}
            </div>
          );
        })}

        {probingDone && (
          <p className="convo-note" role="status">
            {questions.length > 0 && (
              <>
                Customer Probing is complete.
                <br />
              </>
            )}
            Moving on to the Guided Troubleshooting.
          </p>
        )}
        {probingDone &&
          redirects.map((r) => (
            <div key={r.ticketType} role="status" className="notice-info row-between p-3">
              <span className="body-text">{r.text}</span>
              <Button variant="secondary" size="sm" onClick={() => onRedirect(r.ticketType)}>
                Open {r.ticketType} Guides
              </Button>
            </div>
          ))}
        {probingDone && steps.length === 0 && turn(<p className="body-text">This guide has no troubleshooting steps in the source. Follow the source text shown alongside.</p>)}
        {steps.slice(0, shownActions).map((st, i) => {
          const a = actions[String(i)];
          const finished = isActionDone(a);
          const hint = focus.get(i);
          // The owner on record, else the Agent: the agent is the one working the guide, and only the actions reviewed so far name the Customer (the source workbook records no owner).
          const owner = ownerOf(st.text) ?? 'Agent';
          return (
            <div key={`a${i}`} className="stack gap-2">
              {turn(
                <div className="stack gap-3">
                  <div className="row-between">
                    <p className="body-text min-w-0">{st.text}</p>
                    {!finished && owner !== 'Customer' && (
                      <Button variant="ghost" size="icon-sm" className="shrink-0" aria-label={`Check customer account for action ${i + 1}`} title="Opens the customer's account in a side drawer." onClick={() => onCheck(i)}>
                        <Icon path={SEARCH} className="icon-sm" />
                      </Button>
                    )}
                  </div>
                  {askOf(st.text) && <p className="caption-secondary">{askOf(st.text)}</p>}
                  {hint && <p className="caption-secondary">{hint}</p>}
                  {st.details.length > 0 && <SourceDetails details={st.details} />}
                </div>,
                owner,
                { label: 'Guided Troubleshooting', step: i + 1 },
              )}
              {finished && a && reply(`a${i}`, replyOf(a))}
            </div>
          );
        })}
      </div>

      {composer && (
        <form
          className="convo-composer"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            composer.submit(text);
            setText('');
          }}
        >
          {composer.suggestions.length > 0 || composer.others ? (
            <div className="glance-head-actions convo-suggestions-row" role="group" aria-label="Suggested answers">
              {composer.suggestions.map((o) => (
                <Button
                  key={o}
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-pressed={composer.selected ? composer.selected === o : undefined}
                  className={composer.selected === o ? 'convo-suggestion-selected' : undefined}
                  onClick={() => {
                    if (composer.suggest) composer.suggest(o);
                    else if (activeQuestion >= 0) send(activeQuestion, o);
                    else onAction(currentAction, { status: o as ActionStatus, reason: undefined });
                    setText('');
                  }}
                >
                  {o}
                </Button>
              ))}
              {composer.others && (
                <Button type="button" variant="secondary" size="sm" onClick={composer.others}>
                  Others
                </Button>
              )}
            </div>
          ) : null}
          {(composer.label || editing !== undefined) && (
            <label htmlFor="convo-answer" className="caption-strong">
              {composer.label ?? `Change the answer to step ${(editing ?? 0) + 1}`}
            </label>
          )}
          <div className="row gap-2">
            <input
              id="convo-answer"
              className="form-control form-control-default convo-composer-input"
              aria-label="Your answer"
              placeholder={composer.placeholder}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            {editing !== undefined && (
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(undefined)}>
                Cancel
              </Button>
            )}
            <Button type="submit" size="icon" className="convo-send" aria-label="Send answer" title="Send" disabled={!text.trim()}>
              <Icon path={ARROW_RIGHT} className="icon-sm" />
            </Button>
          </div>
        </form>
      )}
      <AccountMsisdnDrawer open={pickingFor !== undefined} onClose={() => setPickingFor(undefined)} lines={accountLines} onPick={(number) => pickingFor !== undefined && send(pickingFor, number)} />
    </Card>
  );
}
