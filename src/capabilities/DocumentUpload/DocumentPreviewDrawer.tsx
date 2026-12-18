import { useMemo } from 'react';
import { documentFileOf } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../SideDrawer';
import { blobUrlOf } from '../../components/domain/AdditionalDocumentsUpload';
import { ScanStatusBadge } from './ScanStatusBadge';
import { useDocumentScans } from './useDocumentScans';
import type { AdditionalDocument } from '../../components/domain/AdditionalDocumentsUpload';

/** The preview of one uploaded document in a side drawer: its image, or its PDF, from the copy held for it. */
export function DocumentPreviewDrawer({ document, onClose }: { document: AdditionalDocument | undefined; onClose: () => void }) {
  const dataUrl = document ? documentFileOf(document.id)?.dataUrl : undefined;
  const pdfUrl = useMemo(() => (dataUrl && /^data:application\/pdf/.test(dataUrl) ? blobUrlOf(dataUrl) : undefined), [dataUrl]);
  const name = document?.fileName ?? 'Document';
  const scan = useDocumentScans(document ? [document] : [])(document?.id ?? '');
  return (
    <Drawer open={Boolean(document)} onClose={onClose} title={name}>
      {scan && (
        <p className="row gap-2 mb-4">
          <ScanStatusBadge scan={scan} />
          {scan.status === 'Failed' && scan.detail && <span className="caption-muted">{scan.detail}</span>}
        </p>
      )}
      {pdfUrl && <iframe title={name} src={pdfUrl} className="h-[70vh] w-full panel-soft" />}
      {dataUrl && /^data:image\//.test(dataUrl) && <img src={dataUrl} alt={name} className="mx-auto max-w-full panel-soft" />}
      {(!dataUrl || !/^data:(application\/pdf|image\/)/.test(dataUrl)) && (
        <p className="body-text">{dataUrl ? 'This file type cannot be previewed.' : 'No copy of this document is held, so it cannot be previewed.'}</p>
      )}
    </Drawer>
  );
}
