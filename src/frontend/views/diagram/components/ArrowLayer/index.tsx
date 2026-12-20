import type { ArrowItem } from '~/frontend/types/diagram';
import { getArrowMarkerId, getArrowStrokeClass, getBadgeClass, getBadgeRectClass, getBadgeTextClass } from '~/frontend/views/diagram/helpers';

interface ArrowLayerProps {
  arrows: ArrowItem[];
}

const BADGE_WIDTH = 22;
const BADGE_HEIGHT = 14;
const BADGE_TEXT_OFFSET = 3.5;

function renderPrerequisite(item: ArrowItem) {
  const strokeClass = getArrowStrokeClass(item);
  const markerEnd = getArrowMarkerId(item);
  const isHighlight = item.emphasis === 'highlight';
  const strokeWidth = isHighlight ? 2 : 1.75;
  const dashArray = isHighlight ? '6 4' : undefined;
  return <path key={item.key} d={item.path} fill="none" strokeWidth={strokeWidth} strokeDasharray={dashArray} markerEnd={markerEnd} className={strokeClass} />;
}

function renderCorequisite(item: ArrowItem) {
  const lineClass = getArrowStrokeClass(item);
  const badgeClass = getBadgeClass(item);
  const rectClass = getBadgeRectClass(item);
  const textClass = getBadgeTextClass(item);
  const badgeX = item.midX - BADGE_WIDTH / 2;
  const badgeY = item.midY - BADGE_HEIGHT / 2;
  return (
    <g key={item.key}>
      <path d={item.path} fill="none" strokeWidth={1} strokeDasharray="3 3" className={lineClass} />
      <g className={badgeClass}>
        <rect x={badgeX} y={badgeY} width={BADGE_WIDTH} height={BADGE_HEIGHT} rx={7} strokeWidth={1} className={rectClass} />
        <text x={item.midX} y={item.midY + BADGE_TEXT_OFFSET} textAnchor="middle" fontSize={9} fontWeight={700} className={textClass}>
          SH
        </text>
      </g>
    </g>
  );
}

export function ArrowLayer({ arrows }: ArrowLayerProps) {
  return (
    <svg className="absolute inset-0 z-0 w-full h-full pointer-events-none overflow-visible" aria-hidden="true">
      <defs>
        <marker id="diagram-head-line" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-diagram-line" />
        </marker>
        <marker id="diagram-head-info" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-info" />
        </marker>
      </defs>
      {arrows.map((item) => {
        if (item.kind === 'prerequisite') {
          return renderPrerequisite(item);
        }
        return renderCorequisite(item);
      })}
    </svg>
  );
}
