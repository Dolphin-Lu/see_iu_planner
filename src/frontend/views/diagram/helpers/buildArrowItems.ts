import type { ArrowEmphasis, ArrowItem, LinkRoute } from '~/frontend/types/diagram';

function pickPrerequisiteEmphasis(activeCode: string | null, fromCode: string, toCode: string): ArrowEmphasis {
  if (!activeCode) {
    return 'normal';
  }
  if (toCode === activeCode) {
    return 'highlight';
  }
  if (fromCode === activeCode) {
    return 'faint';
  }
  return 'hidden';
}

function pickCorequisiteEmphasis(activeCode: string | null, fromCode: string, toCode: string): ArrowEmphasis {
  if (!activeCode) {
    return 'normal';
  }
  if (fromCode === activeCode || toCode === activeCode) {
    return 'highlight';
  }
  return 'hidden';
}

function pickEmphasis(link: LinkRoute, activeCode: string | null): ArrowEmphasis {
  if (link.kind === 'prerequisite') {
    return pickPrerequisiteEmphasis(activeCode, link.fromCode, link.toCode);
  }
  return pickCorequisiteEmphasis(activeCode, link.fromCode, link.toCode);
}

function isLinkedTo(link: LinkRoute, activeCode: string | null): boolean {
  return link.fromCode === activeCode || link.toCode === activeCode;
}

// Mui ten can ve luc nay: binh thuong chi ve duong gan cho do roi; duong xa hien khi re vao mon do hoac khi bat "hien tat ca".
export function buildArrowItems(links: LinkRoute[], activeCode: string | null, isShowingAll: boolean): ArrowItem[] {
  const items: ArrowItem[] = [];
  links.forEach((link) => {
    const isSkipped = link.isFar && !isShowingAll && !isLinkedTo(link, activeCode);
    if (isSkipped) {
      return;
    }
    const emphasis = pickEmphasis(link, activeCode);
    items.push({
      key: link.key,
      kind: link.kind,
      fromCode: link.fromCode,
      toCode: link.toCode,
      path: link.path,
      midX: link.midX,
      midY: link.midY,
      emphasis,
    });
  });
  return items;
}
