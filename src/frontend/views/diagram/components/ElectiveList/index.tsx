import type { ElectiveGroup } from '~/frontend/types/diagram';
import { ElectiveCard } from '~/frontend/views/diagram/components/ElectiveCard';
import { ELECTIVE_FULL_TEXT, ELECTIVE_PICK_HINT } from '~/frontend/views/diagram/constants';

interface ElectiveListProps {
  group: ElectiveGroup;
  onToggle: (group: ElectiveGroup, code: string) => void;
}

export function ElectiveList({ group, onToggle }: ElectiveListProps) {
  const slotCount = group.slots.length;
  const canSwap = slotCount === 1;
  const isFull = !canSwap && group.pickedCount >= slotCount;

  return (
    <section className="rounded-card border border-border bg-surface p-4 space-y-3 shadow-card">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-bold text-text">{group.title}</h2>
          <span aria-hidden="true" className="flex gap-1">
            {group.slots.map((slot) => (
              <span key={slot.slotCode} className={`w-3 h-3 rounded-full ${slot.selectedCode === '' ? 'bg-border-strong' : 'bg-success'}`}></span>
            ))}
          </span>
          <p aria-live="polite" className="text-sm font-semibold text-text">
            {group.pickedCount}/{slotCount} đã chọn
          </p>
        </div>
        <p className="text-sm text-text-muted">
          {isFull ? ELECTIVE_FULL_TEXT : `${group.rule} ${ELECTIVE_PICK_HINT}`}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.cards.map((card) => (
          <li key={card.elective.code}>
            <ElectiveCard card={card} isFull={isFull} onToggle={(code) => onToggle(group, code)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
