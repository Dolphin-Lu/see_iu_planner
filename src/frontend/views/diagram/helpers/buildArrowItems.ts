import type { ArrowEmphasis, ArrowItem, LinkRoute } from '~/frontend/types/diagram';

function pickDirectedEmphasis(activeCode: string | null, fromCode: string, toCode: string): ArrowEmphasis {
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
  if (link.kind === 'corequisite') {
    return pickCorequisiteEmphasis(activeCode, link.fromCode, link.toCode);
  }
  return pickDirectedEmphasis(activeCode, link.fromCode, link.toCode);
}

// Đang tìm một môn và chưa rê chuột: đường của môn đó nổi lên, các đường còn lại trong chuỗi vẫn hiện đủ.
function pickFocusEmphasis(link: LinkRoute, focusCode: string): ArrowEmphasis {
  const isDirect = link.toCode === focusCode || (link.kind === 'corequisite' && link.fromCode === focusCode);
  return isDirect ? 'highlight' : 'normal';
}

function isLinkedTo(link: LinkRoute, activeCode: string | null): boolean {
  return link.fromCode === activeCode || link.toCode === activeCode;
}

// Mui ten can ve luc nay: binh thuong chi ve duong gan cho do roi; duong xa hien khi re vao mon do hoac khi bat "hien tat ca".
export function buildArrowItems(links: LinkRoute[], activeCode: string | null, focusCode: string | null, isShowingAll: boolean): ArrowItem[] {
  const items: ArrowItem[] = [];
  links.forEach((link) => {
    const isSkipped = link.isFar && !isShowingAll && !isLinkedTo(link, activeCode);
    if (isSkipped) {
      return;
    }
    const isFocusing = focusCode !== null && activeCode === null;
    const emphasis = isFocusing ? pickFocusEmphasis(link, focusCode) : pickEmphasis(link, activeCode);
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
