import type { CSSProperties } from 'react';
import { HERO_DOTS, type HeroDotData } from '~/frontend/views/landing/constants';

function renderDot(dot: HeroDotData, index: number) {
  const style = {
    left: dot.left,
    top: dot.top,
    width: dot.sizePx,
    height: dot.sizePx,
    animationDelay: `${dot.delaySeconds}s`,
    '--lo': dot.lowOpacity,
    '--dx': dot.dx,
    '--dy': dot.dy,
    '--t': `${dot.durationSeconds}s`,
  } as CSSProperties;
  return <span key={index} className="landing-dot bg-accent" style={style} aria-hidden="true" />;
}

export function FloatingParticles() {
  return <>{HERO_DOTS.map(renderDot)}</>;
}
