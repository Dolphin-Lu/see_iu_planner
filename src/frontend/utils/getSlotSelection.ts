export function getSlotSelection(selections: Record<string, string>, slotCode: string): string {
  const selected = selections[slotCode];
  return selected || '';
}
