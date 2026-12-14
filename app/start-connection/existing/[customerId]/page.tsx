import { StartConnectionExistingRoute } from '../../../../src/next/routes';
import { customerParams } from '../../../exportParams';

export const generateStaticParams = customerParams;

export default function Page() {
  return <StartConnectionExistingRoute />;
}
