'use client';

import { MotionConfig } from 'motion/react';
import { CallToAction } from './CallToAction';
import { DashboardPreview } from './DashboardPreview';
import { FeatureGrid } from './FeatureGrid';
import { Hero } from './Hero';
import { HowItWorks } from './HowItWorks';
import { LandingFooter } from './LandingFooter';
import { LandingHeader } from './LandingHeader';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function LandingPage({ onOpenLogin, onOpenRegister }: LandingPageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex-1 flex flex-col bg-ink text-cream landing-fade-in">
        <LandingHeader onOpenLogin={onOpenLogin} />
        <main className="flex-1">
          <Hero onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
          <FeatureGrid />
          <HowItWorks />
          <DashboardPreview onOpenLogin={onOpenLogin} />
          <CallToAction onOpenRegister={onOpenRegister} />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
