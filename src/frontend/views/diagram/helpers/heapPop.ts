import type { HeapItem } from './heapPush';

// Lay phan tu cost nho nhat ra khoi hang doi uu tien.
export function heapPop(heap: HeapItem[]): HeapItem | undefined {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length === 0 || !last) {
    return top;
  }
  heap[0] = last;
  let index = 0;
  while (true) {
    const leftIndex = index * 2 + 1;
    const rightIndex = index * 2 + 2;
    let smallest = index;
    if (leftIndex < heap.length && heap[leftIndex].cost < heap[smallest].cost) {
      smallest = leftIndex;
    }
    if (rightIndex < heap.length && heap[rightIndex].cost < heap[smallest].cost) {
      smallest = rightIndex;
    }
    if (smallest === index) {
      break;
    }
    const swapped = heap[smallest];
    heap[smallest] = heap[index];
    heap[index] = swapped;
    index = smallest;
  }
  return top;
}
