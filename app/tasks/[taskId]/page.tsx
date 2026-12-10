import { TaskDetailRoute } from '../../../src/next/routes';
import { taskParams } from '../../exportParams';

export const generateStaticParams = taskParams;

export default function Page() {
  return <TaskDetailRoute />;
}
