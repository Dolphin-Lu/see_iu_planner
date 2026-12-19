import { LandingButton } from '~/frontend/components/LandingButton';
import { LandingFooter } from '../LandingFooter';

interface CallToActionProps {
  onOpenRegister: () => void;
}

export function CallToAction({ onOpenRegister }: CallToActionProps) {
  return (
    <section className="bg-primary text-on-primary">
      <div className="max-w-300 mx-auto px-8 py-18 flex flex-wrap items-center justify-between gap-6">
        <h2 className="m-0 max-w-155 font-serif text-4xl leading-snug">Nhập MSSV, mất chưa tới một phút để bắt đầu.</h2>
        <LandingButton variant="solid" size="lg" onClick={onOpenRegister}>
          Bắt đầu ngay
        </LandingButton>
      </div>
      <LandingFooter />
    </section>
  );
}
