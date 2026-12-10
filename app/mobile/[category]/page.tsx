import { MobileLineRoute } from '../../../src/next/routes';
import { categoryParams } from '../../exportParams';

export const generateStaticParams = () => categoryParams('mobile');

export default function Page() {
  return <MobileLineRoute />;
}
