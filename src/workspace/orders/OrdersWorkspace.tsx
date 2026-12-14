import { useState } from 'react';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { PageHeader, SearchField, Tabs } from '@vfq-it-stack/dxp-ui';
import { MySalesOrders } from '../../modules/order-management/MySalesOrders';
import { FilterSelect } from '../customer360/sections/C360Kit';

import { useAppSelector } from '../../stores/hooks';
import { myOrdersFor, pendingApprovalOf } from '../../modules/order-management/draftVisibility';
import { useEntityRecords } from '../../services/entityHooks';

// Cross-customer order workspace - the standalone counterpart to Customer
// 360's Orders tab. Two views of the agent's OWN orders: all of them, and
// those still waiting on another authorised role. One search box narrows whichever
// tab is open (and the other, so a search carries across the tabs).
export function OrdersWorkspace() {
  const [query, setQuery] = useState('');
  const [orderType, setOrderType] = useState('all');
  const [status, setStatus] = useState('all');
  const [tab, setTab] = useState('mine');
  const orders = (useEntityRecords('orders') ?? []) as unknown as { orderId: string; orderType: string; status: string; createdBy?: string }[];
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const userId = useAppSelector((s) => s.auth.profile?.userId);
  // Orders of a protected-segment customer this role may not see are not listed or counted.
  const guard = useRestrictedCustomers();
  const visibleOrders = guard.filter(orders, (o) => (o as { customerId?: string }).customerId).visible;
  // My Orders: the orders this agent created or submitted. Pending Approval: those of them still waiting on another authorised role. The filters offer only what these hold.
  const mineOrders = myOrdersFor(visibleOrders, personaId, userId);
  const pending = pendingApprovalOf(visibleOrders, personaId, userId).length;
  // The filters belong to the tab that is open: they offer only the types and statuses of ITS orders, and a choice the other tab made that this one cannot hold counts as All.
  const shown = tab === 'approval' ? pendingApprovalOf(visibleOrders, personaId, userId) : mineOrders;
  const typeOptions = [{ value: 'all', label: 'All' }, ...[...new Set(shown.map((o) => o.orderType))].sort().map((v) => ({ value: v, label: v }))];
  const statusOptions = [{ value: 'all', label: 'All' }, ...[...new Set(shown.map((o) => o.status))].sort().map((v) => ({ value: v, label: v }))];
  const typeChoice = typeOptions.some((o) => o.value === orderType) ? orderType : 'all';
  const statusChoice = statusOptions.some((o) => o.value === status) ? status : 'all';
  // The Order Type filter shows whenever there is at least one type, so it is always there to find. The Status filter needs two or more values: with one there is nothing to filter by.
  const hasTypeFilter = typeOptions.length > 1;
  const hasStatusFilter = statusOptions.length > 2;
  const filters = { orderType: hasTypeFilter ? typeChoice : 'all', status: hasStatusFilter ? statusChoice : 'all' };
  return (
    <div className="p-8">
      <PageHeader title={<>Orders</>} />
      <Tabs
        label="Order Views"
        activeKey={tab}
        onChange={setTab}
        // The search sits on the tab row, to the right of the tabs, and fills the rest of the row.
        toolbar={
          <>
            {/* Order Type is always offered; Status is not shown when there is nothing to choose between (one status, as Pending Approval holds). */}
            {hasTypeFilter && (
              <div className="w-full min-w-0 max-w-[var(--size-orders-filter-max-w)]">
                <FilterSelect label="Order Type" value={typeChoice} options={typeOptions} onChange={setOrderType} />
              </div>
            )}
            {hasStatusFilter && (
              <div className="w-full min-w-0 max-w-[var(--size-orders-filter-max-w)]">
                <FilterSelect label="Status" value={statusChoice} options={statusOptions} onChange={setStatus} />
              </div>
            )}
          <SearchField
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            placeholder="Search by order #, customer, order type, status or scenario"
            aria-label="Search orders"
            wrapperClassName="w-full min-w-0 max-w-[var(--size-orders-filter-max-w-wide)]"
          />
          </>
        }
        items={[
          { key: 'mine', label: 'My Orders', content: <MySalesOrders padded={false} query={query} filters={filters} /> },
          { key: 'approval', label: pending > 0 ? `Pending Approval (${pending})` : 'Pending Approval', content: <MySalesOrders padded={false} query={query} filters={filters} pendingOnly /> },
        ]}
      />
    </div>
  );
}
