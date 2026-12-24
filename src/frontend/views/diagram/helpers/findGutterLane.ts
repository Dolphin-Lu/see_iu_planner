import type { GutterSpan } from '~/frontend/types/diagram';
import { GUTTER_LANE_STEP, GUTTER_MARGIN, GUTTER_MAX_LANE_STEPS } from '~/frontend/views/diagram/constants';

// Cac lan (hoanh do) co the dung trong mot khe doc: tam khe, roi lech nhau tung buoc GUTTER_LANE_STEP.
export function findGutterLane(span: GutterSpan): number[] {
  const center = (span.left + span.right) / 2;
  const halfWidth = (span.right - span.left) / 2;
  const limit = halfWidth - GUTTER_MARGIN;
  const lanes: number[] = [center];
  for (let step = 1; step <= GUTTER_MAX_LANE_STEPS; step += 1) {
    const offset = step * GUTTER_LANE_STEP;
    if (offset > limit) {
      break;
    }
    lanes.push(center - offset);
    lanes.push(center + offset);
  }
  return lanes;
}
