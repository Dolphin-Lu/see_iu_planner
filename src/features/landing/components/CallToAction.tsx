'use client';

import { LandingButton } from './LandingButton';
import { Reveal } from './Reveal';

interface CallToActionProps {
  onOpenRegister: () => void;
}

export function CallToAction({ onOpenRegister }: CallToActionProps) {
  return (
    <section className="bg-ink border-t border-ink-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <Reveal>
          <h2 className="font-serif text-3xl sm:text-5xl text-cream">Sẵn sàng xếp lộ trình của bạn?</h2>
          <div className="mt-10">
            <LandingButton variant="solid" onClick={onOpenRegister}>
              Tạo tài khoản
            </LandingButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
