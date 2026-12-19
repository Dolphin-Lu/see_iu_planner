export function getUserStatus(statuses: Record<string, string>, code: string): string {
  const saved = statuses[code];
  return saved || 'none';
}
