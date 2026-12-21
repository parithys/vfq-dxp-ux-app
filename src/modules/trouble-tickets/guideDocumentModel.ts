import type { TroubleshootingRecord } from './troubleshootingTypes';

/** One headed part of a guide's source document (its notes): System Checks, Probing, Troubleshooting Steps and so on. */
export interface DocSection {
  heading: string;
  lines: string[];
}

/** The headings the source notes use to start a part (with or without a trailing colon). */
const HEADING = /^(notes|system checks?|system validation|open ui mandatory checks|probing(\s*(\/|and)\s*(mandatory checks|troubleshooting( steps)?))?|probing (questions|\/ mandatory checks)|probing\/mandatory checks|troubleshooting( steps)?)\s*:?$/i;

/** A guide's notes as headed sections. Text before the first heading is the "Guide" section; a document with no heading is one section. Blank lines are dropped. */
export function parseGuideDocument(notes: string): DocSection[] {
  const sections: DocSection[] = [];
  let current: DocSection | undefined;
  for (const raw of (notes ?? '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (HEADING.test(line)) {
      current = { heading: line.replace(/\s*:$/, ''), lines: [] };
      sections.push(current);
      continue;
    }
    if (!current) {
      current = { heading: 'Guide', lines: [] };
      sections.push(current);
    }
    current.lines.push(line);
  }
  return sections.filter((s) => s.lines.length > 0);
}

/** The Troubleshooting Steps of a guide: its sections headed "Troubleshooting ..." (also "Probing/Troubleshooting Steps"). The drawer shows nothing else of the document. */
export const troubleshootingSections = (notes: string): DocSection[] => parseGuideDocument(notes).filter((s) => /troubleshooting/i.test(s.heading));

export interface DocHit {
  guideId: string;
  /** Index of the section in the guide's parsed document. */
  section: number;
  heading: string;
  snippet: string;
}

const words = (q: string): string[] => q.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Search the document of every guide given: a section matches when every word typed appears in its heading or text (any order, any case). One hit per matching section, in guide order,
 * with the first matching line as its snippet.
 */
export function searchGuideDocuments(guides: TroubleshootingRecord[], query: string, limit = 60): DocHit[] {
  const terms = words(query);
  if (terms.length === 0) return [];
  const hits: DocHit[] = [];
  for (const g of guides) {
    troubleshootingSections(g.notes).forEach((s, section) => {
      const text = `${s.heading}\n${s.lines.join('\n')}`.toLowerCase();
      if (!terms.every((t) => text.includes(t))) return;
      const line = s.lines.find((l) => terms.some((t) => l.toLowerCase().includes(t))) ?? s.lines[0];
      hits.push({ guideId: g.id, section, heading: s.heading, snippet: line });
    });
    if (hits.length >= limit) break;
  }
  return hits.slice(0, limit);
}

const significant = (s: string): Set<string> => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4));

/**
 * The guide of a list to open first: the one that shares the most significant words (4 letters or more) with the guide the agent is in (its title, issue, sub-issue and summary).
 * None shares a word: the first, which is only where the list starts (nothing is implied).
 */
export function relevantGuide(guides: TroubleshootingRecord[], current: Pick<TroubleshootingRecord, 'issue' | 'subIssue' | 'summary' | 'structured'>): TroubleshootingRecord | undefined {
  const want = significant(`${current.structured.title} ${current.issue} ${current.subIssue} ${current.summary}`);
  let best: TroubleshootingRecord | undefined;
  let bestScore = 0;
  for (const g of guides) {
    const have = significant(`${g.structured.title} ${g.issue} ${g.subIssue} ${g.summary}`);
    const score = [...want].filter((w) => have.has(w)).length;
    if (score > bestScore) {
      best = g;
      bestScore = score;
    }
  }
  return best ?? guides[0];
}

/** The page and section of a ticket type's guides that share the most significant words with a topic (the question the agent is on and its answer). No shared word: none (nothing is implied). */
export function relevantSection(guides: TroubleshootingRecord[], topic: string): { guideId: string; section: number } | undefined {
  const want = significant(topic);
  let best: { guideId: string; section: number } | undefined;
  let bestScore = 0;
  for (const g of guides) {
    troubleshootingSections(g.notes).forEach((s, section) => {
      const have = significant(`${s.heading} ${s.lines.join(' ')}`);
      const score = [...want].filter((w) => have.has(w)).length;
      if (score > bestScore) {
        best = { guideId: g.id, section };
        bestScore = score;
      }
    });
  }
  return best;
}

/** A section's lines read as blocks: a subheading, a plain line, or a run of numbered steps each with the "- ..." lines under it. */
export type DocBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'question'; text: string }
  | { kind: 'answer'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'steps'; items: { n: number; text: string; subs: string[] }[] };

const STEP = /^(\d+)[.)]\s+(.*)$/;
const QUESTION = /^Q\d*[.:)]\s*(.*)$/;
const ANSWER = /^A\d*[.:)]\s*(.*)$/;
const SUB = /^[-•–]\s+(.*)$/;

export function formatSection(lines: string[]): DocBlock[] {
  const blocks: DocBlock[] = [];
  for (const line of lines) {
    const step = line.match(STEP);
    const sub = line.match(SUB);
    const question = line.match(QUESTION);
    const answer = line.match(ANSWER);
    const last = blocks[blocks.length - 1];
    if (question) blocks.push({ kind: 'question', text: question[1] });
    else if (answer) blocks.push({ kind: 'answer', text: answer[1] });
    else if (step) {
      const item = { n: Number(step[1]), text: step[2], subs: [] as string[] };
      if (last?.kind === 'steps') last.items.push(item);
      else blocks.push({ kind: 'steps', items: [item] });
    } else if (sub && last?.kind === 'steps') {
      last.items[last.items.length - 1].subs.push(sub[1]);
    } else if (!sub && line.length <= 48 && !/[.:?)!]$/.test(line)) {
      blocks.push({ kind: 'heading', text: line });
    } else {
      blocks.push({ kind: 'text', text: sub ? sub[1] : line });
    }
  }
  return blocks;
}

/** A part of a section the agent can be pointed at on its own: a question with its answer, or a subheading with what follows it ("Local Calls" and its steps). */
export interface DocChunk {
  title: string;
  lines: string[];
}

const isHeadingLine = (line: string): boolean => line.length <= 48 && !/[.:?)!]$/.test(line) && !STEP.test(line) && !SUB.test(line) && !QUESTION.test(line) && !ANSWER.test(line);

/** A section's lines in chunks: a new chunk starts at each question ("Q.", "Q1.") and each subheading; the "A." and step lines that follow stay with it. Every line lands in exactly one chunk. */
export function chunkSection(lines: string[]): DocChunk[] {
  const chunks: DocChunk[] = [];
  for (const line of lines) {
    const last = chunks[chunks.length - 1];
    const startsChunk = QUESTION.test(line) || (isHeadingLine(line) && !(last && last.lines.length === 1 && isHeadingLine(last.lines[0])));
    if (!last || startsChunk) chunks.push({ title: line.replace(QUESTION, '$1'), lines: [line] });
    else last.lines.push(line);
  }
  return chunks;
}

/** The chunk of a section that shares the most significant words with a topic; none shared: none (the whole section is then the answer). */
export function relevantChunk(chunks: DocChunk[], topic: string): number | undefined {
  const want = significant(topic);
  let best: number | undefined;
  let bestScore = 0;
  chunks.forEach((c, i) => {
    const have = significant(c.lines.join(' '));
    const score = [...want].filter((w) => have.has(w)).length;
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  });
  return best;
}
