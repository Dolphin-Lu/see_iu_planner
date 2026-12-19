'use client';

import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface Feature {
  title: string;
  description: string;
  icon: ReactNode;
}

const ICON_CLASS = 'w-7 h-7 text-primary';

const FEATURES: Feature[] = [
  {
    title: 'Xem sơ đồ theo học kỳ',
    description: 'Toàn bộ chương trình đào tạo chia theo từng học kỳ, một màn hình là thấy hết.',
    icon: (
      <svg className={ICON_CLASS} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z" />
      </svg>
    ),
  },
  {
    title: 'Tra tiên quyết / song hành',
    description: 'Mỗi môn ghi rõ phải học gì trước và học cùng môn nào.',
    icon: (
      <svg className={ICON_CLASS} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="12" r="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 8v8M6 12h10" />
      </svg>
    ),
  },
  {
    title: 'Đánh dấu đậu / rớt',
    description: 'Bấm một lần để ghi môn đã đậu hoặc bị rớt, tiến độ được lưu lại.',
    icon: (
      <svg className={ICON_CLASS} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 12.5l5 5L20 6.5" />
      </svg>
    ),
  },
  {
    title: 'Biết môn nào đủ điều kiện đăng ký',
    description: 'Hệ thống tự xét tiên quyết và báo môn nào bạn đã có thể đăng ký.',
    icon: (
      <svg className={ICON_CLASS} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2" />
      </svg>
    ),
  },
];

function renderFeature(feature: Feature, index: number) {
  const delay = index * 0.08;
  return (
    <Reveal key={feature.title} delay={delay}>
      <div className="h-full rounded-card border border-ink-border bg-ink-surface p-6">
        {feature.icon}
        <h3 className="mt-5 text-base font-semibold text-cream">{feature.title}</h3>
        <p className="mt-2 text-sm text-cream-muted leading-relaxed">{feature.description}</p>
      </div>
    </Reveal>
  );
}

export function FeatureGrid() {
  return (
    <section className="bg-ink border-t border-ink-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Reveal>
          <h2 className="font-serif text-3xl sm:text-4xl text-cream max-w-2xl">Mọi thứ cần biết để chọn môn cho kỳ sau.</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{FEATURES.map(renderFeature)}</div>
      </div>
    </section>
  );
}
