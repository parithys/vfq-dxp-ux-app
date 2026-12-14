// Client-side PDF for a table of text (a list export). The prototype has no PDF library and no backend, so this writes a small, standard PDF by hand:
// landscape A4, Helvetica, a header row repeated on every page, thin rules and "Page n of N". Text is Latin-1 only (anything else prints as "?").

export interface PdfTable {
  title: string;
  subtitle?: string;
  columns: string[];
  rows: string[][];
}

const PAGE_W = 842;
const PAGE_H = 595;
const MARGIN = 40;
const FONT = 9;
const ROW_H = 17;
const CHAR_W = 4.9; // a safe average Helvetica advance at 9 pt, so a cell never runs into the next
const FIRST_PAGE_TOP = 78; // room for the title and subtitle
const OTHER_PAGE_TOP = 48;
const FOOTER = 34;

const latin = (s: string): string => s.replace(/[^\x20-\x7E]/g, '?');
const esc = (s: string): string => latin(s).replace(/[\\()]/g, '\\$&');

/** Column widths from the longest value in each column (header included), scaled to fill the printable width. */
export function columnWidths(columns: string[], rows: string[][]): number[] {
  const want = columns.map((c, i) => Math.max(c.length, ...rows.map((r) => (r[i] ?? '').length), 4) * CHAR_W + 14);
  const total = want.reduce((a, b) => a + b, 0);
  const room = PAGE_W - 2 * MARGIN;
  return want.map((w) => (w / total) * room);
}

const fit = (text: string, width: number): string => {
  const max = Math.max(1, Math.floor((width - 10) / CHAR_W));
  const t = latin(text);
  return t.length <= max ? t : `${t.slice(0, Math.max(1, max - 1))}~`;
};

export function buildTablePdf(table: PdfTable): Uint8Array {
  const widths = columnWidths(table.columns, table.rows);
  const rowsFirst = Math.max(1, Math.floor((PAGE_H - FIRST_PAGE_TOP - FOOTER) / ROW_H) - 1);
  const rowsOther = Math.max(1, Math.floor((PAGE_H - OTHER_PAGE_TOP - FOOTER) / ROW_H) - 1);
  const pages: string[][][] = [];
  let i = 0;
  do {
    const take = pages.length === 0 ? rowsFirst : rowsOther;
    pages.push(table.rows.slice(i, i + take));
    i += take;
  } while (i < table.rows.length);

  const contents = pages.map((rows, p) => {
    const ops: string[] = [];
    const text = (x: number, y: number, size: number, font: 'F1' | 'F2', s: string) => ops.push(`BT /${font} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${esc(s)}) Tj ET`);
    let top = PAGE_H - OTHER_PAGE_TOP;
    if (p === 0) {
      text(MARGIN, PAGE_H - 46, 16, 'F2', table.title);
      if (table.subtitle) text(MARGIN, PAGE_H - 62, FONT, 'F1', table.subtitle);
      top = PAGE_H - FIRST_PAGE_TOP;
    }
    const rule = (y: number, gray: number) => ops.push(`${gray} G 0.6 w ${MARGIN} ${y.toFixed(1)} m ${PAGE_W - MARGIN} ${y.toFixed(1)} l S`);
    const rowAt = (y: number, cells: string[], font: 'F1' | 'F2') => {
      let x = MARGIN;
      cells.forEach((c, k) => {
        text(x + 5, y + 5, FONT, font, fit(c, widths[k]));
        x += widths[k];
      });
    };
    rowAt(top - ROW_H, table.columns, 'F2');
    rule(top - ROW_H, 0.3);
    rows.forEach((r, k) => {
      const y = top - ROW_H * (k + 2);
      rowAt(y, r, 'F1');
      rule(y, 0.85);
    });
    if (table.rows.length === 0) text(MARGIN + 5, top - ROW_H * 2 + 5, FONT, 'F1', 'No rows to show.');
    text(PAGE_W / 2 - 30, 20, 8, 'F1', `Page ${p + 1} of ${pages.length}`);
    return ops.join('\n');
  });

  // objects: 1 catalog, 2 pages, 3 Helvetica, 4 Helvetica-Bold, then a page and its content stream per page
  const objs: string[] = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  const kids: number[] = [];
  contents.forEach((c, p) => {
    const pageNo = 5 + p * 2;
    kids.push(pageNo);
    objs[pageNo] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageNo + 1} 0 R >>`;
    objs[pageNo + 1] = `<< /Length ${c.length} >>\nstream\n${c}\nendstream`;
  });
  objs[2] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;

  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let n = 1; n < objs.length; n++) {
    offsets[n] = out.length;
    out += `${n} 0 obj\n${objs[n]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let n = 1; n < objs.length; n++) out += `${String(offsets[n]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // everything written is ASCII (text is reduced to Latin-1 printable), so characters and bytes are the same
  return Uint8Array.from(out, (ch) => ch.charCodeAt(0));
}

export function downloadPdf(filename: string, table: PdfTable): void {
  const url = URL.createObjectURL(new Blob([buildTablePdf(table) as BlobPart], { type: 'application/pdf' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
