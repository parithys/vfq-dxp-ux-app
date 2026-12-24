// Invented document pages for the UI Components Library's file specimens: small pictures drawn in memory, so the previews read a real image File without a scan or an upload.

const page = (title: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="297" viewBox="0 0 210 297"><rect width="210" height="297" fill="#ffffff"/><text x="20" y="40" font-family="sans-serif" font-size="16" fill="#333333">${title}</text>` +
  [70, 95, 120, 145, 170].map((y) => `<rect x="20" y="${y}" width="170" height="8" fill="#d9d9d9"/>`).join('') +
  '</svg>';

/** One made-up document page, as the image File a scan or an upload would hand over. */
export const sampleDocumentPage = (n: number): File => new File([page(`Sample Page ${n}`)], `sample-page-${n}.svg`, { type: 'image/svg+xml' });
