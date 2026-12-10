import { FibreHomeCategoryRoute } from '../../../src/next/routes';
import { categoryParams } from '../../exportParams';

export const generateStaticParams = () => categoryParams('fibre-home');

export default function Page() {
  return <FibreHomeCategoryRoute />;
}
