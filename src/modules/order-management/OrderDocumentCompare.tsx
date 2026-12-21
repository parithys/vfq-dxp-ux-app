import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Card, DOC, Icon, TabStrip } from '@vfq-it-stack/dxp-ui';
import { AttachmentPreview } from './AttachmentPreview';
import { attachmentShape } from './attachmentModel';
import type { OrderAttachment } from './attachmentModel';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';

/** The order facts the entered-details check reads. */
export interface CompareOrder {
  orderId: string;
  customerId?: string;
  customerName?: string;
  idNumber?: string;
  createdAt?: number | string;
  customerType?: string;
  companyName?: string;
  customerSponsor?: string;
  msisdn?: string;
  orderType?: string;
}

function Row({ label, value }: { label: string; value?: ReactNode }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="caption-muted">{label}</dt>
      <dd className="break-words">{value}</dd>
    </div>
  );
}

/** What the agent entered that the document should agree with, by kind of document: the names and numbers an approver reads off the page and checks against the order. */
function enteredDetailsFor(doc: OrderAttachment, order: CompareOrder): { label: string; value?: string }[] {
  const kind = attachmentShape(doc).kind;
  if (kind === 'id-scan' || kind === 'office-id') {
    return [
      { label: 'Name', value: order.customerName },
      { label: 'ID Number', value: order.idNumber },
      { label: 'Customer Type', value: order.customerType },
    ];
  }
  if (kind === 'caf') {
    return [
      { label: 'Customer', value: order.customerName },
      { label: 'ID Number', value: order.idNumber },
      { label: 'Order', value: order.orderId },
      { label: 'MSISDN', value: order.msisdn ? toLocalMsisdn(order.msisdn) : order.msisdn },
    ];
  }
  return [
    { label: 'Customer', value: order.customerName },
    { label: 'ID Number', value: order.idNumber },
    { label: 'Company', value: order.companyName },
    { label: 'Sponsor', value: order.customerSponsor },
  ];
}

/**
 * Order Details with the supporting documents beside it. "Compare with documents" puts the entered details on the left and the order's scanned / uploaded documents on the right, where they stay in view
 * (sticky) while the details scroll, so an approver reads the order and the document together without switching tabs. Below the document, the entered values it should agree with are listed again.
 */
export function OrderDocumentCompare({
  order,
  attachments,
  renderDetails,
  defaultOpen = false,
}: {
  order: CompareOrder;
  attachments: OrderAttachment[];
  /** The order details; `compact` is the half-width, single-column form used beside the documents. */
  renderDetails: (compact: boolean) => ReactNode;
  /** Open from the start: an order awaiting approval that has documents to check. The agent can still close it. */
  defaultOpen?: boolean;
}) {
  const [compare, setCompare] = useState(defaultOpen && attachments.length > 0);
  const [selected, setSelected] = useState('0');
  const doc = attachments[Number(selected)] ?? attachments[0];
  return (
    <>
      <div className="row-between mb-4">
        <p className="text-secondary">{compare ? 'The entered details and the documents submitted with this order, side by side.' : 'Compare the entered details with the scanned or uploaded documents.'}</p>
        <Button variant="secondary" aria-pressed={compare} onClick={() => setCompare((on) => !on)}>
          {compare ? 'Close Comparison' : 'Compare with Documents'}
        </Button>
      </div>
      {compare ? (
        <div className="two-col-top">
          <div className="min-w-0">{renderDetails(true)}</div>
          <aside className="min-w-0 lg:sticky lg:top-4" aria-label="Documents to compare">
            <Card className="p-5">
              <div className="mb-4 row-baseline divider-bottom pb-3">
                <h3 className="title title-md font-semibold">Documents</h3>
                <span className="caption-muted">
                  {attachments.length} document{attachments.length === 1 ? '' : 's'}
                </span>
              </div>
              {!doc ? (
                <div className="stack-middle gap-2 py-8 text-center">
                  <Icon path={DOC} className="size-14 text-muted" strokeWidth={1.5} />
                  <p className="text-secondary">No documents were recorded for this order.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {attachments.length > 1 && (
                    <TabStrip items={attachments.map((a, i) => ({ key: String(i), label: a.label }))} active={selected} onChange={setSelected} label="Documents" />
                  )}
                  <div className="stack-middle min-h-64 text-center" aria-live="polite">
                    <AttachmentPreview doc={doc} order={order} />
                  </div>
                  <div>
                    <h4 className="title title-sm mb-3">Entered Details to Check Against This Document</h4>
                    <dl className="fields-rows">
                      {enteredDetailsFor(doc, order).map((r) => (
                        <Row key={r.label} label={r.label} value={r.value} />
                      ))}
                    </dl>
                  </div>
                </div>
              )}
            </Card>
          </aside>
        </div>
      ) : (
        renderDetails(false)
      )}
    </>
  );
}
