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

// Mui ten can ve luc nay: moi duong deu hien (ke ca noi xa), hover thi duong lien quan noi bat.
export function buildArrowItems(links: LinkRoute[], activeCode: string | null): ArrowItem[] {
  const items: ArrowItem[] = [];
  links.forEach((link) => {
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
