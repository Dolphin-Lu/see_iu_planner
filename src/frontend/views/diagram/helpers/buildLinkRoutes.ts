import type { ArrowKind, CellRects, CourseRelations, LinkRoute, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { FAR_COLUMN_SPAN } from '~/frontend/views/diagram/constants';
import { buildEntryOffsets } from './buildEntryOffsets';
import { buildRoutingLayout } from './buildRoutingLayout';
import { findColumnIndex } from './findColumnIndex';
import { routeWithClearEntry } from './routeWithClearEntry';

interface LinkSpec {
  key: string;
  kind: ArrowKind;
  fromCode: string;
  toCode: string;
  isFar: boolean;
}

const KEY_PREFIX: Record<ArrowKind, string> = {
  prerequisite: 'p',
  previous: 'v',
  corequisite: 'c',
};

interface OwnedSegment extends Segment {
  owner: string;
}

function makeSpec(layout: RoutingLayout, rects: CellRects, kind: ArrowKind, fromCode: string, toCode: string): LinkSpec | null {
  const fromRect = rects[fromCode];
  const toRect = rects[toCode];
  if (!fromRect || !toRect) {
    return null;
  }
  const columnSpan = Math.abs(findColumnIndex(layout, fromRect) - findColumnIndex(layout, toRect));
  const isFar = columnSpan > FAR_COLUMN_SPAN;
  const prefix = KEY_PREFIX[kind];
  return { key: `${prefix}-${fromCode}-${toCode}`, kind, fromCode, toCode, isFar };
}

function collectSpecs(relations: CourseRelations, rects: CellRects, layout: RoutingLayout): LinkSpec[] {
  const specs: LinkSpec[] = [];
  Object.keys(relations).forEach((code) => {
    const relation = relations[code];
    relation.prerequisites.forEach((fromCode) => {
      const spec = makeSpec(layout, rects, 'prerequisite', fromCode, code);
      if (spec) {
        specs.push(spec);
      }
    });
    relation.previousCourses.forEach((fromCode) => {
      const spec = makeSpec(layout, rects, 'previous', fromCode, code);
      if (spec) {
        specs.push(spec);
      }
    });
    relation.corequisites.forEach((otherCode) => {
      if (otherCode < code) {
        return;
      }
      const spec = makeSpec(layout, rects, 'corequisite', code, otherCode);
      if (spec) {
        specs.push(spec);
      }
    });
  });
  return specs;
}

// Cac duong cung mon nguon dung canh nhau trong thu tu dinh tuyen de de di chung mot truc.
function sortBySource(specs: LinkSpec[], rects: CellRects): LinkSpec[] {
  return [...specs].sort((first, second) => {
    const firstRect = rects[first.fromCode];
    const secondRect = rects[second.fromCode];
    return firstRect.left - secondRect.left || firstRect.top - secondRect.top;
  });
}

// Dinh tuyen MOI duong noi mot lan (khong phu thuoc con tro): duong gan truoc, duong xa sau de tranh duong gan.
export function buildLinkRoutes(relations: CourseRelations, rects: CellRects): LinkRoute[] {
  const layout = buildRoutingLayout(rects);
  if (layout.columns.length === 0) {
    return [];
  }
  const specs = collectSpecs(relations, rects, layout);
  const nearSpecs = sortBySource(specs.filter((spec) => !spec.isFar), rects);
  const farSpecs = sortBySource(specs.filter((spec) => spec.isFar), rects);
  const entryOffsets = buildEntryOffsets(relations, rects);
  const used: OwnedSegment[] = [];
  const routes: LinkRoute[] = [];
  [...nearSpecs, ...farSpecs].forEach((spec) => {
    const foreign = used.filter((segment) => segment.owner !== spec.fromCode);
    const entryOffset = entryOffsets[`${spec.fromCode}-${spec.toCode}`] ?? 0;
    const { geometry, segments } = routeWithClearEntry(rects[spec.fromCode], rects[spec.toCode], layout, foreign, entryOffset);
    segments.forEach((segment) => used.push({ ...segment, owner: spec.fromCode }));
    const isLongCorequisite = spec.kind === 'corequisite' && !geometry.isStraight;
    const isFar = spec.isFar || isLongCorequisite;
    routes.push({ ...spec, ...geometry, isFar });
  });
  return routes;
}
