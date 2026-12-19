import { useMemo } from 'react';
import { isActiveService, listCustomerServices } from '../../../engines/customerServicesEngine';
import type { ServiceSources } from '../../../engines/customerServicesEngine';
import type { CustomerRecord } from '../../../engines/customer360Engine';
import { useEntityRecords } from '../../../services/entityHooks';

/** A line on the customer's account that a query can be raised on: a mobile number or a fibre / fixed service, in service. */
export interface AccountLine {
  identifier: string;
  tab: 'mobile' | 'fibre';
}

/** Every service on the customer's account, as Customer 360 lists them. */
export function useCustomerServices(customerId: string) {
  const customers = useEntityRecords('customers');
  const accounts = useEntityRecords('accounts');
  const assets = useEntityRecords('installed-assets');
  const gigahome = useEntityRecords('gigahome-osntv-subscriptions');
  const iptv = useEntityRecords('iptv-stb-bundles');
  const devices = useEntityRecords('smart-devices');
  return useMemo(() => {
    const owner = ((customers ?? []) as unknown as CustomerRecord[]).find((c) => c.customerId === customerId);
    if (!owner || !accounts || !assets || !gigahome || !iptv || !devices) return [];
    const sources = { accounts, installedAssets: assets, gigahome, iptvBundles: iptv, smartDevices: devices } as unknown as ServiceSources;
    return listCustomerServices(owner, sources);
  }, [customers, accounts, assets, gigahome, iptv, devices, customerId]);
}

/** The services on the customer's account that are in service. */
export function useActiveServices(customerId: string) {
  const services = useCustomerServices(customerId);
  return useMemo(() => services.filter(isActiveService), [services]);
}

/** The mobile numbers on the customer's account that are in service (a service id that is not a mobile number is left out), as the records hold them. */
export function useCustomerMobileNumbers(customerId: string): string[] {
  const services = useActiveServices(customerId);
  return useMemo(() => services.filter((l) => l.tab === 'mobile' && /^\+?974\d{8}$/.test(l.identifier)).map((l) => l.identifier), [services]);
}

/** Every line on the customer's account in service: the mobile numbers, and the fibre / fixed services (the lines the query flow offers). */
export function useCustomerAccountLines(customerId: string): AccountLine[] {
  const services = useActiveServices(customerId);
  return useMemo(
    () =>
      services.flatMap((l): AccountLine[] =>
        l.tab === 'mobile' ? (/^\+?974\d{8}$/.test(l.identifier) ? [{ identifier: l.identifier, tab: 'mobile' }] : []) : l.tab === 'fibre' ? [{ identifier: l.identifier, tab: 'fibre' }] : [],
      ),
    [services],
  );
}
