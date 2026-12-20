import { ROUTE_DIAGRAM } from '~/frontend/constants';
import { useAuthGuard, useExtractionFlow, usePageReset } from '~/frontend/hooks';
import { useProgressStatuses } from './useProgressStatuses';

export function useDiagramPage() {
  const isReady = useAuthGuard();
  const flow = useExtractionFlow('curriculum', isReady);
  const statuses = useProgressStatuses();
  usePageReset(ROUTE_DIAGRAM, flow.resetToStart);
  return { isReady, statuses, ...flow };
}
