'use client';

import { Reveal } from './Reveal';

interface Step {
  number: string;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  { number: '01', title: 'Nhập MSSV', description: 'Hệ thống tự nhận ngành CEA hoặc ET từ mã số sinh viên.' },
  { number: '02', title: 'Đánh dấu môn đã học', description: 'Chọn môn nào đã đậu, môn nào bị rớt.' },
  { number: '03', title: 'Xem môn đủ điều kiện', description: 'Thấy ngay những môn bạn có thể đăng ký kỳ tới.' },
];

function renderStep(step: Step, index: number) {
  const delay = index * 0.1;
  return (
    <Reveal key={step.number} delay={delay}>
      <div className="border-t border-ink-border pt-6">
        <span className="font-serif text-5xl text-primary">{step.number}</span>
        <h3 className="mt-4 text-lg font-semibold text-cream">{step.title}</h3>
        <p className="mt-2 text-sm text-cream-muted leading-relaxed">{step.description}</p>
      </div>
    </Reveal>
  );
}

export function HowItWorks() {
  return (
    <section className="bg-ink">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
        <Reveal>
          <h2 className="font-serif text-3xl sm:text-4xl text-cream">Ba bước là xong.</h2>
        </Reveal>
        <div className="mt-12 grid gap-8 md:grid-cols-3">{STEPS.map(renderStep)}</div>
      </div>
    </section>
  );
}
