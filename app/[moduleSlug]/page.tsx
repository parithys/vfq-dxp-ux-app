import { ModuleRoute } from '../../src/next/routes';
import { moduleParams } from '../exportParams';

export const generateStaticParams = moduleParams;

export default function Page() {
  return <ModuleRoute />;
}
