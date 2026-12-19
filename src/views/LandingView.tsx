'use client';

import { LandingPage } from '~/features/landing/components/LandingPage';

interface LandingViewProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function LandingView({ onOpenLogin, onOpenRegister }: LandingViewProps) {
  return <LandingPage onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />;
}
