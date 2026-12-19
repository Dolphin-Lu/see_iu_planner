'use client';

import { useReducedMotion } from 'motion/react';
import { CourseCard } from '~/features/curriculum/components/CourseCard';
import type { ResolvedCourse } from '~/types/course';
import { usePreviewCycle } from '../hooks/usePreviewCycle';
import { Reveal } from './Reveal';

interface DashboardPreviewProps {
  onOpenLogin: () => void;
}

const NO_POOL: ResolvedCourse[] = [];

function ignoreElectiveChange() {
  // Thẻ mẫu không có môn tự chọn.
}

export function DashboardPreview({ onOpenLogin }: DashboardPreviewProps) {
  const isReduced = useReducedMotion();
  const isAnimated = !isReduced;
  const preview = usePreviewCycle(isAnimated);

  const renderCard = (course: ResolvedCourse) => {
    const info = preview.eligibility.getCourseStatus(course);
    const getUserStatus = (code: string) => preview.eligibility.getUserStatus(code);
    return (
      <CourseCard
        key={course.code}
        course={course}
        info={info}
        getUserStatus={getUserStatus}
        electivePool={NO_POOL}
        selectedElective=""
        isGeneralSlot={false}
        onSetStatus={preview.setStatus}
        onElectiveChange={ignoreElectiveChange}
        onOpenDetail={onOpenLogin}
      />
    );
  };

  return (
    <section className="bg-ink">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
        <Reveal>
          <h2 className="font-serif text-3xl sm:text-4xl text-cream max-w-2xl">Đậu một môn, môn kế tiếp mở khóa.</h2>
          <p className="mt-4 text-sm sm:text-base text-cream-muted max-w-2xl leading-relaxed">
            Bản mô phỏng bên dưới dùng đúng thẻ môn của ứng dụng. Thử bấm Đậu hoặc Rớt để xem môn phụ thuộc đổi theo.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mt-10">
          <div className="rounded-card bg-bg p-4 sm:p-8 border border-ink-border">
            <div className="grid gap-4 sm:grid-cols-2">{preview.courses.map(renderCard)}</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
