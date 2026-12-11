/** The labels of a Preview retrieval's audit line (queryFlow/lineDetailsModel.retrievalAuditDetail), in the order it writes them. */
const AUDIT_LABELS = ['MSISDN', 'Query Type', 'Service Type', 'Rule', 'Status'] as const;

/**
 * A troubleshooting step's detail as label / value rows when it is a Preview retrieval's audit line ("MSISDN +974... | Query Type Network Related | ... | Rule MAP-01 | Status Retrieved (12/12 fields)");
 * undefined for any other detail, which is shown as written. A line that does not parse completely is not split: nothing is guessed.
 */
export function parseAuditDetail(detail: string | undefined): { label: string; value: string }[] | undefined {
  if (!detail?.includes(' | ')) return undefined;
  const rows: { label: string; value: string }[] = [];
  for (const part of detail.split(' | ')) {
    if (part === 'No rule') {
      rows.push({ label: 'Rule', value: 'None' });
      continue;
    }
    const label = AUDIT_LABELS.find((l) => part.startsWith(`${l} `));
    if (!label) return undefined;
    rows.push({ label, value: part.slice(label.length + 1) });
  }
  return rows.some((r) => r.label === 'Status') ? rows : undefined;
}
