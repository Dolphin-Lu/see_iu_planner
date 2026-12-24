import type { IconName } from '~/frontend/constants';
import { ICON_PATHS } from '~/frontend/constants';

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = 'w-4 h-4' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
