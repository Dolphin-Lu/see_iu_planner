export interface HeapItem {
  cost: number;
  id: number;
}

// Day vao hang doi uu tien (min-heap theo cost).
export function heapPush(heap: HeapItem[], item: HeapItem): void {
  heap.push(item);
  let index = heap.length - 1;
  while (index > 0) {
    const parentIndex = Math.floor((index - 1) / 2);
    if (heap[parentIndex].cost <= heap[index].cost) {
      break;
    }
    const parent = heap[parentIndex];
    heap[parentIndex] = heap[index];
    heap[index] = parent;
    index = parentIndex;
  }
}
