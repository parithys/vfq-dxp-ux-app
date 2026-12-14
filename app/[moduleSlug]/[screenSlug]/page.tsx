import { ScreenRoute } from '../../../src/next/routes';
import { screenParams } from '../../exportParams';

export const generateStaticParams = screenParams;

export default function Page() {
  return <ScreenRoute />;
}
