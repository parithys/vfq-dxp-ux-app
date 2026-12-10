import { PageHeader } from '@vfq-it-stack/dxp-ui';
import { OrderApprovalQueue } from '../../modules/order-management/OrderApprovalQueue';

// The approver's queue: orders awaiting a decision, in one place of the left navigation. (Orders > Pending Approval is the agent's OWN submitted orders waiting on someone else.)
export function OrderApprovalsWorkspace() {
  return (
    <div className="p-8">
      <PageHeader title={<>Order Approval Queue</>} description={<>Orders awaiting a decision. Assign one to yourself to open it; orders routed to another role show who they need.</>} />
      <OrderApprovalQueue padded={false} />
    </div>
  );
}
