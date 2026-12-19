'use client';

import { motion, useReducedMotion } from 'motion/react';
import { FloatingParticles } from './FloatingParticles';
import { LandingButton } from './LandingButton';

interface HeroProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function Hero({ onOpenLogin, onOpenRegister }: HeroProps) {
  const isReduced = useReducedMotion();
  const hiddenState = { opacity: 0, y: 28 };
  const initial = isReduced ? false : hiddenState;
  const visibleState = { opacity: 1, y: 0 };
  const titleTransition = { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const };
  const subtitleTransition = { duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] as const };
  const buttonsTransition = { duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <section className="relative bg-ink overflow-hidden">
      <FloatingParticles />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 lg:py-40">
        <motion.h1
          className="font-serif text-4xl sm:text-6xl lg:text-7xl text-cream leading-[1.1] max-w-4xl"
          initial={initial}
          animate={visibleState}
          transition={titleTransition}
        >
          Lộ trình học Điện – Điện tử, rõ từng học kỳ.
        </motion.h1>
        <motion.p
          className="mt-8 text-base sm:text-lg text-cream-muted max-w-2xl leading-relaxed"
          initial={initial}
          animate={visibleState}
          transition={subtitleTransition}
        >
          Dành cho sinh viên Khoa Kỹ thuật Điện – Điện tử, ĐH Quốc tế – ĐHQG TP.HCM (Handbook 2024).
        </motion.p>
        <motion.div className="mt-10 flex flex-wrap gap-3" initial={initial} animate={visibleState} transition={buttonsTransition}>
          <LandingButton variant="solid" onClick={onOpenRegister}>
            Tạo tài khoản
          </LandingButton>
          <LandingButton variant="outline" onClick={onOpenLogin}>
            Đăng nhập
          </LandingButton>
        </motion.div>
      </div>
    </section>
  );
}
