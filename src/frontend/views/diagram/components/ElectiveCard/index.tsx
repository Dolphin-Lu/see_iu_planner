import type { ElectiveCardItem, ElectiveCardState } from '~/frontend/types/diagram';
import type { IconName } from '~/frontend/constants';
import { CourseBadge } from '~/frontend/views/diagram/components/CourseBadge';
import { Icon } from '~/frontend/components/Icon';
import { COREQUISITE_PREFIX, ELECTIVE_IN_ROUTE_LABEL, PREREQUISITE_PREFIX } from '~/frontend/views/diagram/constants';

interface ElectiveCardProps {
  card: ElectiveCardItem;
  isFull: boolean;
  onToggle: (code: string) => void;
}

const STATE_CLASS: Record<ElectiveCardState, string> = {
  free: 'border-border bg-surface',
  picked: 'border-success bg-success-soft',
  inRoute: 'border-transparent bg-surface-muted',
  unavailable: 'border-transparent bg-surface-muted',
};

function renderCodes(icon: IconName, label: string, codes: string[]) {
  if (codes.length === 0) return null;
  return (
    <span title={`${label}: ${codes.join(', ')}`} className="flex items-center gap-1">
      <Icon name={icon} className="w-3 h-3" />
      <span className="sr-only">{label}: </span>
      {codes.join(', ')}
    </span>
  );
}

export function ElectiveCard({ card, isFull, onToggle }: ElectiveCardProps) {
  const { elective, state } = card;
  const isPicked = state === 'picked';
  const canAdd = state === 'free' && !isFull;
  const isClickable = isPicked || canAdd;
  const pointerClass = isClickable ? 'cursor-pointer hover:border-primary' : 'cursor-not-allowed';
  const markClass = isPicked ? 'bg-success text-on-primary' : 'bg-surface-muted text-primary';

  return (
    <button
      type="button"
      aria-pressed={isPicked}
      disabled={!isClickable}
      onClick={() => onToggle(elective.code)}
      className={`h-full w-full flex items-center gap-3 text-left rounded-full border-2 p-2 transition ${STATE_CLASS[state]} ${pointerClass}`}
    >
      <CourseBadge code={elective.code} name={elective.name} category="elective" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-4 text-text">{elective.name}</span>
        <span className="mt-0.5 flex flex-wrap gap-x-3 text-label text-text-muted">
          <span>
            {elective.code} · {elective.credits} TC
          </span>
          {renderCodes('lock', PREREQUISITE_PREFIX, elective.prerequisites)}
          {renderCodes('link', COREQUISITE_PREFIX, elective.corequisites)}
        </span>
        {isPicked && <span className="block text-label font-semibold text-success">{card.semesterTitle}</span>}
        {state === 'inRoute' && <span className="block text-label font-semibold text-text-muted">{ELECTIVE_IN_ROUTE_LABEL}</span>}
      </span>
      {isClickable && (
        <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${markClass}`}>
          <Icon name={isPicked ? 'check' : 'plus'} />
        </span>
      )}
    </button>
  );
}
