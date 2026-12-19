import { LandingLayout } from '~/frontend/layouts/LandingLayout';
import { CallToAction } from './components/CallToAction';
import { FeatureGrid } from './components/FeatureGrid';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';

interface LandingViewProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function LandingView({ onOpenLogin, onOpenRegister }: LandingViewProps) {
  return (
    <LandingLayout>
      <Hero onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
      <FeatureGrid />
      <HowItWorks />
      <CallToAction onOpenRegister={onOpenRegister} />
    </LandingLayout>
  );
}
