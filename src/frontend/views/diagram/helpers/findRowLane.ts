import type { RowGap } from '~/frontend/types/diagram';
import { LANE_STEP, MAX_LANE_STEPS, ROW_LANE_MARGIN } from '~/frontend/views/diagram/constants';

// Cac lan (tung do) co the dung trong khe giua hai o xep chong: tam khe, roi lech tung buoc LANE_STEP neu du cho.
export function findRowLane(gap: RowGap): number[] {
  const center = (gap.top + gap.bottom) / 2;
  const halfHeight = (gap.bottom - gap.top) / 2;
  const limit = halfHeight - ROW_LANE_MARGIN;
  const lanes: number[] = [center];
  for (let step = 1; step <= MAX_LANE_STEPS; step += 1) {
    const offset = step * LANE_STEP;
    if (offset > limit) {
      break;
    }
    lanes.push(center - offset);
    lanes.push(center + offset);
  }
  return lanes;
}
