import { forgetDocumentFile, pdfPageCountOfFile, readFileAsDataUrl, rememberDocumentFile, uploadFileProblem } from '@vfq-it-stack/dxp-ui';
import { forgetScan } from './documentScanStore';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { UPLOAD_RULES } from '../../components/domain/documentUploadRules';

/** A file taken by the capture control (an upload, or a scan accepted after review), checked against the shared upload rules and kept for preview: the document, or why it was refused. */
export async function holdDocument(file: File, label: string, requirementId?: string, capture: 'upload' | 'scan' = 'upload'): Promise<{ document?: AdditionalDocument; problem?: string }> {
  const problem = uploadFileProblem(file, UPLOAD_RULES.supporting);
  if (problem) return { problem };
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name}`;
  try {
    rememberDocumentFile(id, await readFileAsDataUrl(file), file.type);
  } catch {
    /* the document is still attached; it just cannot be opened */
  }
  return { document: { id, label, fileName: file.name, sizeBytes: file.size, pageCount: await pdfPageCountOfFile(file), requirementId, capture } };
}

/** Lets go of the copy kept for a document that has been removed or replaced. */
export const releaseDocument = (document: AdditionalDocument): void => {
  forgetDocumentFile(document.id);
  forgetScan(document.id);
};
