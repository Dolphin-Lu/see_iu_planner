import { Reveal } from '~/frontend/components/Reveal';
import { LandingButton } from '~/frontend/components/LandingButton';
import { LandingFooter } from '~/frontend/views/landing/components/LandingFooter';

interface CallToActionProps {
  onOpenRegister: () => void;
}

export function CallToAction({ onOpenRegister }: CallToActionProps) {
  return (
    <section className="bg-primary text-on-primary">
      <div className="max-w-300 mx-auto px-8 py-18 flex flex-wrap items-center justify-between gap-6">
        <Reveal className="max-w-155">
          <h2 className="m-0 font-serif text-4xl leading-snug">Nhập MSSV, mất chưa tới một phút để bắt đầu.</h2>
        </Reveal>
        <Reveal className="reveal-delay-1">
          <LandingButton variant="solid" size="lg" onClick={onOpenRegister}>
            Bắt đầu ngay
          </LandingButton>
        </Reveal>
      </div>
      <LandingFooter />
    </section>
  );
}
