import type { Point, RouteSearchInput } from '~/frontend/types/diagram';
import { BEND_COST } from '~/frontend/views/diagram/constants';
import { heapPop } from './heapPop';
import { heapPush } from './heapPush';
import type { HeapItem } from './heapPush';
import { scoreRouteStep } from './scoreRouteStep';

const HORIZONTAL = 0;
const VERTICAL = 1;

// Tim duong re it nhat tren luoi (cac khe doc x cac khe ngang), khong cat o nao. Tra ve cac dinh o giua, hoac null.
export function searchRoute(input: RouteSearchInput): Point[] | null {
  const { xs, ys } = input;
  const yCount = ys.length;
  const stateCount = xs.length * yCount * 2;
  const dist = new Float64Array(stateCount).fill(Infinity);
  const previous = new Int32Array(stateCount).fill(-1);
  const heap: HeapItem[] = [];
  const startYIndex = ys.indexOf(input.startY);
  const endYIndex = ys.indexOf(input.endY);
  const endStubByX = new Map<number, number>();

  const toId = (xIndex: number, yIndex: number, direction: number) => (xIndex * yCount + yIndex) * 2 + direction;

  input.startLanes.forEach((lane) => {
    const xIndex = xs.indexOf(lane);
    const id = toId(xIndex, startYIndex, HORIZONTAL);
    const cost = Math.abs(lane - input.startX);
    dist[id] = cost;
    heapPush(heap, { cost, id });
  });
  input.endLanes.forEach((lane) => {
    const xIndex = xs.indexOf(lane);
    endStubByX.set(xIndex, Math.abs(input.endX - lane));
  });

  let bestCost = Infinity;
  let bestId = -1;

  const tryMove = (fromId: number, fromCost: number, xIndex: number, yIndex: number, direction: number, fromDirection: number) => {
    if (xIndex < 0 || xIndex >= xs.length || yIndex < 0 || yIndex >= yCount) {
      return;
    }
    const fromNode = Math.floor(fromId / 2);
    const fromX = xs[Math.floor(fromNode / yCount)];
    const fromY = ys[fromNode % yCount];
    const segment = { ax: fromX, ay: fromY, bx: xs[xIndex], by: ys[yIndex] };
    const stepCost = scoreRouteStep(segment, input.blockers, input.used);
    if (stepCost === null) {
      return;
    }
    let bend = 0;
    if (direction !== fromDirection) {
      bend = BEND_COST;
    }
    const nextCost = fromCost + stepCost + bend;
    const nextId = toId(xIndex, yIndex, direction);
    if (nextCost >= dist[nextId]) {
      return;
    }
    dist[nextId] = nextCost;
    previous[nextId] = fromId;
    heapPush(heap, { cost: nextCost, id: nextId });
  };

  while (heap.length > 0) {
    const current = heapPop(heap);
    if (!current || current.cost >= bestCost) {
      break;
    }
    if (current.cost > dist[current.id]) {
      continue;
    }
    const direction = current.id % 2;
    const node = Math.floor(current.id / 2);
    const xIndex = Math.floor(node / yCount);
    const yIndex = node % yCount;
    const endStub = endStubByX.get(xIndex);
    if (endStub !== undefined && yIndex === endYIndex) {
      let bendBack = 0;
      if (direction === VERTICAL) {
        bendBack = BEND_COST;
      }
      const total = current.cost + endStub + bendBack;
      if (total < bestCost) {
        bestCost = total;
        bestId = current.id;
      }
    }
    tryMove(current.id, current.cost, xIndex - 1, yIndex, HORIZONTAL, direction);
    tryMove(current.id, current.cost, xIndex + 1, yIndex, HORIZONTAL, direction);
    tryMove(current.id, current.cost, xIndex, yIndex - 1, VERTICAL, direction);
    tryMove(current.id, current.cost, xIndex, yIndex + 1, VERTICAL, direction);
  }

  if (bestId < 0) {
    return null;
  }
  const points: Point[] = [];
  let cursor = bestId;
  while (cursor >= 0) {
    const node = Math.floor(cursor / 2);
    points.push({ x: xs[Math.floor(node / yCount)], y: ys[node % yCount] });
    cursor = previous[cursor];
  }
  return points.reverse();
}
