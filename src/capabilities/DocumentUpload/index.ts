// Document Upload: the one way to attach documents to an order - Additional Documents (a typed label, then the file), the signed-CAF upload,
// and the rules every upload shares (accepted types, size limit, refusal messages). The implementation lives with the domain components
// (components/domain/AdditionalDocumentsUpload.tsx, CafDocumentUpload.tsx, documentUploadRules.ts, and the shared list / scan review / drop zone / scan store files) so patterns can use it without reaching up
// into capabilities; this is the capability's public API for journeys and screens. Change an upload here (or its rules) and every journey has it.
export { AdditionalDocumentsUpload, HeldDocumentPreview, usePreviewUploads } from '../../components/domain/AdditionalDocumentsUpload';
export type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
export { CafDocumentUpload } from '../../components/domain/CafDocumentUpload';
export type { CafDocument } from '../../components/domain/CafDocumentUpload';
export { UPLOAD_RULES } from '../../components/domain/documentUploadRules';
export { DocumentCaptureActions, uploadFileProblem } from '@vfq-it-stack/dxp-ui';
export type { UploadRules } from '@vfq-it-stack/dxp-ui';
export { SupportingDocumentField } from './SupportingDocumentField';
export { DocumentList } from '../../components/domain/DocumentList';
export { DocumentPreviewDrawer } from '../../components/domain/DocumentPreviewDrawer';
export { holdDocument, releaseDocument } from '../../components/domain/heldDocuments';
export { ScanReview } from '../../components/domain/ScanReview';
export { useScanReview } from '../../components/domain/useScanReview';
export type { ScanReviewState } from '../../components/domain/useScanReview';
export { mockScanOutcome, SCAN_DURATION_MS } from '../../components/domain/documentScanStore';
export type { DocumentScan, DocumentScanStatus } from '../../components/domain/documentScanStore';
export { useDocumentScans } from '../../components/domain/useDocumentScans';
export { ScanStatusBadge } from '../../components/domain/ScanStatusBadge';
export { UploadDropZone } from '../../components/domain/UploadDropZone';
