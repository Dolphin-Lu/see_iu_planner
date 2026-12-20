import Link from 'next/link';
import type { MouseEvent } from 'react';

interface SidebarItemProps {
  href: string;
  label: string;
  iconPath: string;
  isActive: boolean;
  onSelect: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const ITEM_BASE_CLASS = 'flex items-center gap-3 h-10 px-2 rounded-button overflow-hidden transition-colors duration-(--duration-fast) motion-reduce:transition-none';
const ACTIVE_CLASS = 'bg-accent text-on-accent';
const IDLE_CLASS = 'text-on-primary-muted hover:bg-on-primary/10 hover:text-on-primary';

export function SidebarItem(props: SidebarItemProps) {
  const tone = props.isActive ? ACTIVE_CLASS : IDLE_CLASS;
  const currentValue = props.isActive ? 'page' : undefined;
  const activeLabel = `${props.label} (đang mở, bấm lại để về màn đầu)`;
  const ariaLabel = props.isActive ? activeLabel : props.label;

  return (
    <Link href={props.href} aria-label={ariaLabel} aria-current={currentValue} onClick={props.onSelect} className={`${ITEM_BASE_CLASS} ${tone}`}>
      <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d={props.iconPath} />
      </svg>
      <span className="whitespace-nowrap text-sm font-semibold opacity-0 transition-opacity duration-(--duration-base) motion-reduce:transition-none group-hover:opacity-100 group-has-focus-visible:opacity-100 group-data-[open=true]:opacity-100">
        {props.label}
      </span>
    </Link>
  );
}
