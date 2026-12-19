import { Badge, Card, DataTable } from '@vfq-it-stack/dxp-ui';
import type { Customer360Data } from '../../engines/customer360Engine';
import { BillingProfileDetails } from '../../workspace/customer360/BillingAccountPage';
import type { BillingProfile } from '../../workspace/customer360/BillingAccountPage';
import { billingProfileAlignment } from './billingProfileAlignment';

/**
 * The billing profile check: which billing profile each of the customer's line items is on, whether they all agree, and below it the billing account itself (Customer 360's Billing
 * Account) with its own Edit actions - so an agent can see whether an update took, and fix what did not, without leaving the guide.
 */
export function BillingProfileCheck({
  data,
  selectedIdentifier,
  onProfileSaved,
}: {
  data: Customer360Data;
  /** The line chosen in Service Selection: its row is marked. */
  selectedIdentifier?: string;
  onProfileSaved: (billingProfileId: string, patch: Partial<BillingProfile>) => void;
}) {
  const { rows, groups } = billingProfileAlignment(data.installedAssets, data.billingProfiles as { billingProfileId: string; name?: string }[]);
  return (
    <div className="stack gap-4">
      <Card className="p-4 stack gap-3">
        <div className="row-between">
          <h3 className="title title-sm">Billing Profile of Each Line Item</h3>
          {rows.length > 0 && (
            <Badge variant={groups === 1 ? 'success' : 'warning'}>{groups === 1 ? 'All on One Profile' : `${groups} Different Profiles`}</Badge>
          )}
        </div>
        <DataTable
          dense
          variant="plain"
          pageSize={Infinity}
          rows={rows}
          rowKey={(r) => r.id}
          emptyMessage="No line items on file for this customer."
          columns={[
            {
              key: 'item',
              header: 'Line Item',
              render: (r) => (
                <span className="stack gap-0.5">
                  <span className={r.serviceId === selectedIdentifier ? 'font-semibold' : undefined}>{r.product}</span>
                  <span className="caption-secondary">{r.serviceId ?? '-'}</span>
                </span>
              ),
            },
            { key: 'profile', header: 'Billing Profile', render: (r) => (r.profileLabel ?? <span className="text-muted">Not Recorded</span>) },
            { key: 'status', header: 'Status', render: (r) => <Badge variant={r.status === 'Active' ? 'success' : 'filled-neutral'}>{r.status ?? '-'}</Badge> },
          ]}
        />
      </Card>
      {(data.billingProfiles as unknown as BillingProfile[]).map((profile) => (
        <Card key={profile.billingProfileId} className="p-4 stack gap-3">
          <div className="row-between">
            <h3 className="title title-sm">{profile.name}</h3>
            <Badge variant="filled-neutral">{profile.billingProfileId}</Badge>
          </div>
          <BillingProfileDetails
            profile={profile}
            customerId={data.customer.customerId}
            customerName={data.customer.name}
            onSaved={(patch) => onProfileSaved(profile.billingProfileId, patch)}
          />
        </Card>
      ))}
    </div>
  );
}
