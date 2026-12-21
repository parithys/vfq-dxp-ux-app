import { useEffect, useRef, useState } from 'react';
import { Badge, Button, CHEVRON_RIGHT, Icon, SearchField, Spinner } from '@vfq-it-stack/dxp-ui';
import { SideDrawer } from '../components/primitives/SideDrawer';
import { MIN_QUERY_LENGTH } from '../workspace/customer-search/CustomerSearchResults';
import { useCustomerSearch } from '../workspace/customer-search/useCustomerSearch';
import { getCustomer360, toActiveCustomerSummary, type Customer360Data, type CustomerRecord } from '../engines/customer360Engine';
import { canViewCustomerSegment } from '../engines/agentPrivilegeEngine';
import { isClosedTicket } from '../lib/statusTone';
import { toLocalMsisdn } from '../components/domain/msisdnPickerModel';
import { customerContextActions } from '../stores/customerContextSlice';
import { useAction, useAppSelector } from '../stores/hooks';
import { useNavigate } from '../lib/router';
import { closeUniversalSearch, useUniversalSearchOpen } from './universalSearchState';

const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));

function Facts({ rows }: { rows: [string, string | undefined][] }) {
  return (
    <dl className="data-rows-ruled">
      {rows.map(([k, v]) => (
        <div key={k} className="split-top gap-4 data-row body-text">
          <dt className="text-secondary">{k}</dt>
          <dd className={v ? 'value-right font-semibold' : 'value-right text-muted'}>{v ?? 'Not available'}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A customer's key details, read from their records: who they are, their account and what is open on it. */
function CustomerDetails({ customer, onBack, onOpen }: { customer: CustomerRecord; onBack: () => void; onOpen: () => void }) {
  const [data, setData] = useState<Customer360Data | undefined>();
  useEffect(() => {
    let cancelled = false;
    void getCustomer360(customer.customerId).then((d) => !cancelled && setData(d));
    return () => {
      cancelled = true;
    };
  }, [customer.customerId]);
  const openTickets = data ? data.tickets.filter((t) => !isClosedTicket(String(t.status ?? ''))).length : undefined;
  const account = data?.accounts[0] as unknown as Record<string, unknown> | undefined;
  return (
    <div className="stack gap-4">
      <div className="row-between">
        <Button variant="secondary" size="sm" onClick={onBack}>
          Back to Results
        </Button>
        {customer.blacklisted && <Badge variant="danger">Blacklisted</Badge>}
      </div>
      <div>
        <h3 className="title title-md">{customer.name}</h3>
        <p className="caption-secondary">
          {customer.customerId} · {customer.segment}
        </p>
      </div>
      <Facts
        rows={[
          ['Customer Type', text((customer as unknown as Record<string, unknown>).accountType) ?? customer.segment],
          [customer.idType, customer.qid],
          ['Nationality', customer.nationality],
          ['Date of Birth', customer.dob],
          ['Primary MSISDN', customer.phone ? toLocalMsisdn(customer.phone) : undefined],
          ['Email', customer.email],
          ['Preferred Language', customer.preferredLanguage],
        ]}
      />
      {!data ? (
        <Spinner label="Loading the Customer" />
      ) : (
        <Facts
          rows={[
            ['Account', text(account?.accountId)],
            ['Accounts', String(data.accounts.length)],
            ['Open Tickets', String(openTickets ?? 0)],
            ['Open Orders', String(data.orders.filter((o) => !/complete|closed|cancel/i.test(String(o.status ?? ''))).length)],
          ]}
        />
      )}
      <div className="actions-end">
        <Button onClick={onOpen}>
          Open Customer 360
          <Icon path={CHEVRON_RIGHT} className="icon-xs" />
        </Button>
      </div>
    </div>
  );
}

/**
 * Universal Search as a side drawer over the current page: the Customer Search box and results, and - on choosing a customer - their key details in the same drawer. The agent leaves the
 * page only by choosing Open Customer 360. Mounted once, by the shell.
 */
export function UniversalSearchDrawer() {
  const open = useUniversalSearchOpen();
  const navigate = useNavigate();
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const setActiveCustomer = useAction(customerContextActions.setActiveCustomer);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [chosen, setChosen] = useState<CustomerRecord | undefined>();
  const { results, businesses, searching } = useCustomerSearch(submitted);
  const trimmed = query.trim();
  const canSearch = trimmed.length >= MIN_QUERY_LENGTH;
  const showing = submitted !== '' && trimmed === submitted;
  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);
  const run = () => {
    if (canSearch && !searching) setSubmitted(trimmed);
  };
  const close = () => {
    closeUniversalSearch();
    setChosen(undefined);
  };
  const visible = results.filter(({ customer }) => canViewCustomerSegment(personaId, customer.segment));

  return (
    <SideDrawer open={open} onClose={close} title="Customer Search" subtitle="Find a customer by mobile number, QID, customer number, account number, name or email.">
      {chosen ? (
        <CustomerDetails
          customer={chosen}
          onBack={() => setChosen(undefined)}
          onOpen={() => {
            setActiveCustomer(toActiveCustomerSummary(chosen));
            close();
            navigate(`/customer/${chosen.customerId}`, { state: { navKey: 'customer-search' } });
          }}
        />
      ) : (
        <div className="stack gap-4">
          <form
            role="search"
            aria-label="Customer search"
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <SearchField
              ref={inputRef}
              aria-label="Customer search query"
              placeholder="Search a customer by mobile, QID, account number…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => {
                setQuery('');
                setSubmitted('');
              }}
            />
          </form>
          {!showing && <p className="caption-muted">{canSearch ? 'Press Enter to search.' : `Enter at least ${MIN_QUERY_LENGTH} characters, then press Enter.`}</p>}
          {showing && searching && <Spinner label="Searching" />}
          {showing && !searching && visible.length === 0 && businesses.length === 0 && <p className="muted-body">No customer record matches “{submitted}”.</p>}
          {showing && !searching && (
            <ul className="card overflow-hidden" aria-label="Customers found">
              {visible.map(({ customer }) => (
                <li key={customer.customerId} className="row-rule">
                  <button type="button" className="issue-result focus-ring" onClick={() => setChosen(customer)}>
                    <span className="issue-result-text">
                      <span className="body-text font-semibold">{customer.name}</span>
                      <span className="caption-secondary truncate">
                        {customer.customerId} · {customer.segment}
                        {customer.phone ? ` · ${toLocalMsisdn(customer.phone)}` : ''}
                      </span>
                    </span>
                    {customer.blacklisted && <Badge variant="danger">Blacklisted</Badge>}
                    <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                  </button>
                </li>
              ))}
              {businesses.map(({ account, users }) => (
                <li key={account.enterpriseAccountId} className="row-rule">
                  <button
                    type="button"
                    className="issue-result focus-ring"
                    onClick={() => {
                      close();
                      navigate(`/customer/${account.enterpriseAccountId}`, { state: { navKey: 'customer-search' } });
                    }}
                  >
                    <span className="issue-result-text">
                      <span className="body-text font-semibold">{account.name}</span>
                      <span className="caption-secondary truncate">
                        {account.enterpriseAccountId} · {users.length} linked user{users.length === 1 ? '' : 's'}
                      </span>
                    </span>
                    <Badge variant="outlined-red">Business</Badge>
                    <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SideDrawer>
  );
}
