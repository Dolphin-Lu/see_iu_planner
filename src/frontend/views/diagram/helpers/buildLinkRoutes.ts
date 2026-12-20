import type { ArrowKind, CellRects, CourseRelations, LinkRoute, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { FAR_COLUMN_SPAN } from '~/frontend/views/diagram/constants';
import { buildRoutingLayout } from './buildRoutingLayout';
import { computeLinkGeometry } from './computeLinkGeometry';
import { findColumnIndex } from './findColumnIndex';

interface LinkSpec {
  key: string;
  kind: ArrowKind;
  fromCode: string;
  toCode: string;
  isFar: boolean;
}

function makeSpec(layout: RoutingLayout, rects: CellRects, kind: ArrowKind, fromCode: string, toCode: string): LinkSpec | null {
  const fromRect = rects[fromCode];
  const toRect = rects[toCode];
  if (!fromRect || !toRect) {
    return null;
  }
  const columnSpan = Math.abs(findColumnIndex(layout, fromRect) - findColumnIndex(layout, toRect));
  const isFar = columnSpan > FAR_COLUMN_SPAN;
  const prefix = kind === 'prerequisite' ? 'p' : 'c';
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

// Dinh tuyen MOI duong noi mot lan (khong phu thuoc con tro): duong gan truoc, duong xa sau de tranh duong gan.
export function buildLinkRoutes(relations: CourseRelations, rects: CellRects): LinkRoute[] {
  const layout = buildRoutingLayout(rects);
  if (layout.columns.length === 0) {
    return [];
  }
  const specs = collectSpecs(relations, rects, layout);
  const nearSpecs = specs.filter((spec) => !spec.isFar);
  const farSpecs = specs.filter((spec) => spec.isFar);
  const used: Segment[] = [];
  const routes: LinkRoute[] = [];
  [...nearSpecs, ...farSpecs].forEach((spec) => {
    const geometry = computeLinkGeometry(rects[spec.fromCode], rects[spec.toCode], layout, used);
    routes.push({ ...spec, ...geometry });
  });
  return routes;
}
