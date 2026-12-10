import { BillingAccountRoute } from '../../../src/next/routes';
import { billingProfileParams } from '../../exportParams';

export const generateStaticParams = billingProfileParams;

export default function Page() {
  return <BillingAccountRoute />;
}
