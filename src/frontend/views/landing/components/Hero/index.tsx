import { LandingButton } from '~/frontend/components/LandingButton';
import { FloatingParticles } from '../FloatingParticles';
import { HeroCards } from '../HeroCards';
import { HeroTitle } from '../HeroTitle';
import { LandingHeader } from '../LandingHeader';

interface HeroProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function Hero({ onOpenLogin, onOpenRegister }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-primary text-on-primary">
      <FloatingParticles />
      <LandingHeader onOpenLogin={onOpenLogin} />
      <div className="relative max-w-300 mx-auto px-8 pt-18 pb-24 flex flex-wrap items-center gap-14">
        <div className="landing-rise isolate grow-999 basis-120 min-w-0 flex flex-col gap-6">
          <p className="m-0 text-eyebrow font-semibold tracking-widest uppercase text-accent">Khoa Điện · Handbook 2024</p>
          <HeroTitle />
          <p className="m-0 max-w-130 text-lg leading-relaxed text-on-primary/80">
            Xem sơ đồ đào tạo theo học kỳ, tra tiên quyết, đánh dấu môn đã đậu hay rớt. Planner tự tính môn đủ điều kiện cho bạn.
          </p>
          <div className="flex flex-wrap gap-3">
            <LandingButton variant="solid" size="lg" onClick={onOpenRegister}>
              Tạo tài khoản bằng MSSV
            </LandingButton>
            <LandingButton variant="outline" size="lg" onClick={onOpenLogin}>
              Đăng nhập
            </LandingButton>
          </div>
        </div>
        <HeroCards />
      </div>
    </section>
  );
}
