'use client';

import { LandingButton } from './LandingButton';

interface LandingHeaderProps {
  onOpenLogin: () => void;
}

export function LandingHeader({ onOpenLogin }: LandingHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-ink/90 backdrop-blur border-b border-ink-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <span className="font-serif text-lg sm:text-xl text-cream tracking-wide">SEE-IU Planner</span>
        <LandingButton variant="outline" onClick={onOpenLogin} className="px-4! py-2!">
          Đăng nhập
        </LandingButton>
      </div>
    </header>
  );
}
