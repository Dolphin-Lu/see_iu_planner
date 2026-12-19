export function getToggleClass(userStatus: string, target: string): string {
  if (userStatus !== target) return 'text-text-muted hover:bg-border';
  if (target === 'passed') return 'bg-success text-on-primary shadow-sm';
  if (target === 'failed') return 'bg-danger text-on-primary shadow-sm';
  return 'bg-accent text-on-accent shadow-sm';
}
