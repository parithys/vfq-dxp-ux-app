import { useEffect, useMemo, useState } from 'react';
import { Icon, DOC } from '@vfq-it-stack/dxp-ui';
import { ScannedIdPreview } from '../../components/domain/ScannedIdPreview';
import type { SpecimenIdentity } from '../../components/domain/scannedIdModel';
import { formatDateTime } from '../../lib/format';
import { attachmentShape } from './attachmentModel';
import type { AttachmentOrder, OrderAttachment } from './attachmentModel';
import { getEntity, listEntities } from '../../services/entityOps';
import { orderFileOf } from '../../engines/orderFiles';

const dmy = (iso?: string): string => {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

/** The person on the card: the order's customer, with date of birth, nationality and the document's expiry from their records. */

/** The person on the card: the order's customer, with date of birth, nationality and the document's expiry from their records. */
function useOrderIdentity(order: AttachmentOrder): SpecimenIdentity | undefined {
  const [identity, setIdentity] = useState<SpecimenIdentity | undefined>();
  useEffect(() => {
    let live = true;
    void (async () => {
      const customer = order.customerId
        ? await getEntity<{ name?: string; dob?: string; nationality?: string }>('customers', order.customerId)
        : undefined;
      const docs = await listEntities<{ documentNumber: string; expiryDate?: string }>('identity-documents');
      const doc = docs.find((d) => d.documentNumber === order.idNumber);
      if (!live || !order.idNumber || !(order.customerName ?? customer?.name)) return;
      setIdentity({
        name: order.customerName ?? customer?.name ?? '',
        idNo: order.idNumber,
        nationality: customer?.nationality ?? '',
        dob: dmy(customer?.dob),
        expiry: dmy(doc?.expiryDate),
      });
    })();
    return () => {
      live = false;
    };
  }, [order.customerId, order.customerName, order.idNumber]);
  return identity;
}

/** A sheet of paper standing in for a document the journey recorded but did not keep the file of. */

/** A sheet of paper standing in for a document the journey recorded but did not keep the file of. */
function Sheet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="sheet-box panel-soft shadow-raised">
      <div className="mb-3 row gap-2 divider-bottom pb-3">
        <Icon path={DOC} className=" icon-md text-muted" strokeWidth={1.5} />
        <p className="title title-md font-semibold">{title}</p>
      </div>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="spread py-1 text-[length:var(--fs-body)]">
      <span className="text-muted">{label}</span>
      <span className="value-right">{value}</span>
    </div>
  );
}

/** A data URL as an object URL (browsers do not open a data: URL as a page, but they open a blob), released when the view goes. */
function useBlobUrl(dataUrl: string | undefined): string | undefined {
  const url = useMemo(() => {
    const m = dataUrl ? /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl) : null;
    if (!m) return undefined;
    const bytes = m[2] ? Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(m[3]));
    return URL.createObjectURL(new Blob([bytes], { type: m[1] || 'application/octet-stream' }));
  }, [dataUrl]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

/** The file the journey stored for this attachment, as it was scanned or uploaded: an image is shown, a PDF embedded, any other type offered to open. */
function StoredFile({ doc, file }: { doc: OrderAttachment; file: { dataUrl: string; mime: string } }) {
  const url = useBlobUrl(file.dataUrl);
  const name = doc.fileName ?? doc.label;
  return (
    <div className="stack-center gap-3 w-full">
      {file.mime.startsWith('image/') ? (
        <img src={file.dataUrl} alt={doc.label} className="max-h-full max-w-full object-contain" />
      ) : file.mime === 'application/pdf' && url ? (
        <object data={url} type="application/pdf" aria-label={doc.label} className="w-full aspect-[3/4]">
          <a href={url} target="_blank" rel="noreferrer" className="link">Open {name}</a>
        </object>
      ) : url ? (
        <a href={url} download={name} className="link">Download {name}</a>
      ) : null}
      <p className="caption-secondary">{doc.label}{doc.detail ? ` - ${doc.detail}` : ''}</p>
    </div>
  );
}

/** The preview pane of the Attachments tab: the document itself where there is one to draw, never a "no preview" notice. */

/** The preview pane of the Attachments tab: the document itself where there is one to draw, never a "no preview" notice. */
export function AttachmentPreview({ doc, order }: { doc: OrderAttachment; order: AttachmentOrder }) {
  const identity = useOrderIdentity(order);
  const shape = attachmentShape(doc);
  const created = order.createdAt ? formatDateTime(order.createdAt) : undefined;
  // The file the journey kept comes first: what was scanned or uploaded is what the approver reviews, not a specimen of it.
  const stored = orderFileOf(doc.fileId);
  if (stored) return <StoredFile doc={doc} file={stored} />;

  if (shape.kind === 'id-scan' && shape.documentType) {
    return (
      <div className="stack-center gap-3 w-full">
        <div className="w-full max-w-md">
          <ScannedIdPreview side={shape.side} documentType={shape.documentType} identity={identity} />
        </div>
        <p className="caption-secondary">{doc.label} - {doc.detail}</p>
      </div>
    );
  }
  if (shape.kind === 'office-id') {
    return (
      <div className="stack-center gap-3 w-full">
        <div className="w-full max-w-md">
          <ScannedIdPreview side="front" variant={shape.variant} identity={identity} />
        </div>
        <p className="caption-secondary">{doc.label} - {doc.detail}</p>
      </div>
    );
  }
  if (shape.kind === 'caf') {
    return (
      <Sheet title="Customer Application Form">
        <Row label="Customer" value={order.customerName} />
        <Row label="ID Number" value={order.idNumber} />
        <Row label="Order" value={order.orderId} />
        <Row label="Signed" value={created} />
        <p className="mt-3 caption-muted">Customer Signature</p>
        <div className="mt-1 placeholder-center placeholder-tile">
          {doc.previewUrl ? (
            <img src={doc.previewUrl} alt={`Signature of ${order.customerName ?? 'the customer'}`} className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="text-secondary">{doc.detail ?? 'Signed'}</span>
          )}
        </div>
      </Sheet>
    );
  }
  // A document with no stored file (one recorded before files were kept, or one the session no longer holds): its recorded details on a sheet.
  return (
    <Sheet title={doc.label}>
      <Row label="Customer" value={order.customerName} />
      <Row label="Order" value={order.orderId} />
      <Row label="Details" value={doc.detail} />
      <Row label="Added" value={created} />
    </Sheet>
  );
}
