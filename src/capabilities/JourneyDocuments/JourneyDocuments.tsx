import { Card } from '@vfq-it-stack/dxp-ui';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';
import { DocumentList } from '../../components/domain/DocumentList';

/**
 * View All Journey Documents: every document uploaded anywhere in the journey, in one list. Each shows its file name (a link that opens the
 * document in a preview), its file size and its scan result. Nothing is deleted from here: a document is removed where it was uploaded.
 */
export function JourneyDocuments({ documents, title = 'All Journey Documents' }: { documents: AdditionalDocument[]; title?: string }) {
  return (
    <Card className="p-5 stack gap-3">
      <h3 className="title title-sm">
        {title} <span className="caption-muted">({documents.length})</span>
      </h3>
      {documents.length === 0 ? <p className="caption-muted">No documents have been uploaded in this journey yet.</p> : <DocumentList documents={documents} ariaLabel={title} rich />}
    </Card>
  );
}
