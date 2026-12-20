'use client';

import { BADGE_LOOKS, HERO_CARDS, type HeroCardData } from '~/frontend/views/landing/constants';
import { getBadgeLook } from '~/frontend/views/landing/helpers';
import { useCycleTick } from '~/frontend/views/landing/hooks';

function getCardBadgeIndex(card: HeroCardData, tick: number): number {
  if (card.isCycling) return tick % BADGE_LOOKS.length;
  return card.fixedBadgeIndex;
}

function getPopClass(card: HeroCardData, tick: number): string {
  if (!card.isCycling) return '';
  if (tick % 2 === 0) return 'landing-pop';
  return '';
}

export function HeroCards() {
  const tick = useCycleTick();

  const renderCard = (card: HeroCardData) => {
    const badgeIndex = getCardBadgeIndex(card, tick);
    const look = getBadgeLook(badgeIndex);
    const popClass = getPopClass(card, tick);
    const cardStyle = { marginLeft: card.shiftPx, animationDelay: `${card.delaySeconds}s` };
    return (
      <div key={card.code} className="landing-bob bg-surface text-text rounded-card px-4.5 py-4 flex flex-col gap-3 shadow-float" style={cardStyle}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-text-muted">
            {card.code} · {card.credits} TC
          </span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${look.className} ${popClass}`}>{look.label}</span>
        </div>
        <span className="text-base font-semibold">{card.name}</span>
      </div>
    );
  };

  return <div className="landing-rise grow basis-95 min-w-0 hidden md:flex flex-col gap-3.5 landing-rise-late">{HERO_CARDS.map(renderCard)}</div>;
}
