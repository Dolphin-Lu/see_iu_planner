import type { ArrowItem } from '~/frontend/types/diagram';

const HIDDEN_CLASS = 'opacity-(--diagram-hidden-opacity)';

export function getArrowStrokeClass(item: ArrowItem): string {
  if (item.emphasis === 'hidden') {
    return `diagram-arrow ${HIDDEN_CLASS} stroke-diagram-line`;
  }
  if (item.emphasis === 'faint') {
    return 'diagram-arrow opacity-(--diagram-unlock-opacity) stroke-diagram-line';
  }
  if (item.emphasis === 'highlight' && item.kind === 'prerequisite') {
    return 'diagram-arrow stroke-info';
  }
  if (item.emphasis === 'highlight') {
    return 'diagram-arrow stroke-corequisite';
  }
  return 'diagram-arrow stroke-diagram-line';
}

export function getArrowMarkerId(item: ArrowItem): string {
  if (item.kind === 'corequisite') {
    return '';
  }
  if (item.emphasis === 'highlight') {
    return 'url(#diagram-head-info)';
  }
  return 'url(#diagram-head-line)';
}

export function getBadgeClass(item: ArrowItem): string {
  if (item.emphasis === 'hidden') {
    return `diagram-arrow ${HIDDEN_CLASS}`;
  }
  return 'diagram-arrow';
}

export function getBadgeRectClass(item: ArrowItem): string {
  if (item.emphasis === 'highlight') {
    return 'fill-corequisite-soft stroke-corequisite';
  }
  return 'fill-surface stroke-diagram-line';
}

export function getBadgeTextClass(item: ArrowItem): string {
  if (item.emphasis === 'highlight') {
    return 'fill-corequisite';
  }
  return 'fill-text-muted';
}
