'use client';

import { useMemo, useState } from 'react';
import { showToast } from '~/components/ui/useToast';
import { CurriculumGrid } from '~/features/curriculum/components/CurriculumGrid';
import { SearchFilterBar } from '~/features/curriculum/components/SearchFilterBar';
import { useCurriculum } from '~/features/curriculum/hooks/useCurriculum';
import { EnglishNotice } from '~/features/progress/components/EnglishNotice';
import { RetakeBanner } from '~/features/progress/components/RetakeBanner';
import { SettingsBar } from '~/features/progress/components/SettingsBar';
import type { SettingsBarProps } from '~/features/progress/components/SettingsBar';
import { StatsCards } from '~/features/progress/components/StatsCards';
import { progressStore, useProgress } from '~/features/progress/hooks/useProgress';
import { ProgressCalculator } from '~/features/progress/ProgressCalculator';
import type { CourseStatusFilter } from '~/types/course';

const YEAR_ONE_SEMESTER_COUNT = 2;

interface DashboardViewProps {
  onOpenCourse: (code: string) => void;
  settingsBarProps: SettingsBarProps;
}

export function DashboardView({ onOpenCourse, settingsBarProps }: DashboardViewProps) {
  const progress = useProgress();
  const curriculum = useCurriculum();
  const [filter, setFilter] = useState<CourseStatusFilter>('all');
  const [search, setSearch] = useState('');

  const stats = useMemo(() => {
    const calculator = new ProgressCalculator(curriculum.allCourses, curriculum.eligibility);
    return calculator.calculate();
  }, [curriculum.allCourses, curriculum.eligibility]);

  const handleSetStatus = (code: string, status: string) => {
    progressStore.setCourseStatus(code, status);
  };

  const handleElectiveChange = (slotCode: string, selectedCode: string) => {
    progressStore.setElective(slotCode, selectedCode);
    if (selectedCode) {
      showToast(`Đã chọn môn ${selectedCode} cho ${slotCode}`);
      return;
    }
    showToast('Đã bỏ chọn môn tự chọn');
  };

  const handleTickYear1 = () => {
    const yearOneSemesters = curriculum.semesters.slice(0, YEAR_ONE_SEMESTER_COUNT);
    const codes: string[] = [];
    yearOneSemesters.forEach((semester) => {
      semester.courses.forEach((course) => codes.push(course.code));
    });
    progressStore.markPassed(codes);
    showToast('Đã tick đậu toàn bộ các môn Năm 1!');
  };

  const handleResetProgress = () => {
    progressStore.resetCurrentMajor();
    showToast('Đã xóa toàn bộ trạng thái môn học của ngành hiện tại.');
  };

  return (
    <>
      <SettingsBar {...settingsBarProps} />
      <EnglishNotice english={progress.english} />
      <StatsCards stats={stats} />
      <RetakeBanner failedCourses={stats.failedCourses} onOpenCourse={onOpenCourse} />
      <SearchFilterBar
        search={search}
        filter={filter}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
        onTickYear1={handleTickYear1}
        onResetProgress={handleResetProgress}
      />
      <CurriculumGrid
        semesters={curriculum.semesters}
        resolver={curriculum.resolver}
        eligibility={curriculum.eligibility}
        filter={filter}
        search={search}
        onSetStatus={handleSetStatus}
        onElectiveChange={handleElectiveChange}
        onOpenDetail={onOpenCourse}
      />
    </>
  );
}
