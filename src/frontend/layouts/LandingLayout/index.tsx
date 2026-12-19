import type { ReactNode } from 'react';

interface LandingLayoutProps {
  children: ReactNode;
}

export function LandingLayout({ children }: LandingLayoutProps) {
  return (
    <div className="flex-1 flex flex-col bg-bg text-text landing-fade-in">
      <main className="flex-1">{children}</main>
    </div>
  );
}
