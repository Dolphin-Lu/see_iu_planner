import { useCallback, useMemo, useState } from 'react';
import { ROUTE_HOME } from '~/frontend/constants';
import { usePageReset, useToast } from '~/frontend/hooks';
import type { StudentIdDetection } from '~/frontend/hooks';
import { useProgressStore, useUiStore } from '~/frontend/store';
import type { CourseStatusFilter } from '~/frontend/types/course';
import { calculateProgress } from '~/frontend/utils';
import type { SettingsBarProps } from '~/frontend/views/dashboard/components/SettingsBar';
import { getYearOneCodes } from '~/frontend/views/dashboard/helpers';
import { useCurriculum } from './useCurriculum';
import type { CurriculumData } from './useCurriculum';
import type { ProgressStats } from '~/frontend/types/progress';

export interface UseDashboardResult {
  curriculum: CurriculumData;
  stats: ProgressStats;
  english: string;
  filter: CourseStatusFilter;
  search: string;
  settingsBarProps: SettingsBarProps;
  setFilter: (filter: CourseStatusFilter) => void;
  setSearch: (search: string) => void;
  openCourse: (code: string) => void;
  handleSetStatus: (code: string, status: string) => void;
  handleElectiveChange: (slotCode: string, selectedCode: string) => void;
  handleTickYear1: () => void;
  handleResetProgress: () => void;
}

export function useDashboard(detection: StudentIdDetection): UseDashboardResult {
  const showToast = useToast();
  const curriculum = useCurriculum();
  const major = useProgressStore((state) => state.major);
  const cohort = useProgressStore((state) => state.cohort);
  const english = useProgressStore((state) => state.english);
  const openCourse = useUiStore((state) => state.openCourse);
  const [filter, setFilter] = useState<CourseStatusFilter>('all');
  const [search, setSearch] = useState('');

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  usePageReset(ROUTE_HOME, scrollToTop);

  const stats = useMemo(() => calculateProgress(curriculum.allCourses, curriculum.statuses), [curriculum.allCourses, curriculum.statuses]);

  const handleSetStatus = (code: string, status: string) => {
    useProgressStore.getState().setCourseStatus(code, status);
  };

  const handleElectiveChange = (slotCode: string, selectedCode: string) => {
    useProgressStore.getState().setElective(slotCode, selectedCode);
    if (selectedCode) {
      showToast(`Đã chọn môn ${selectedCode} cho ${slotCode}`);
      return;
    }
    showToast('Đã bỏ chọn môn tự chọn');
  };

  const handleTickYear1 = () => {
    const codes = getYearOneCodes(curriculum.semesters);
    useProgressStore.getState().markPassed(codes);
    showToast('Đã tick đậu toàn bộ các môn Năm 1!');
  };

  const handleResetProgress = () => {
    useProgressStore.getState().resetCurrentMajor();
    showToast('Đã xóa toàn bộ trạng thái môn học của ngành hiện tại.');
  };

  const handleCohortChange = (nextCohort: string) => {
    useProgressStore.getState().setCohort(nextCohort);
    showToast(`Đã chuyển sang khóa ${nextCohort} (tạm dùng khung Handbook 2024 cho đến khi cập nhật PDF riêng).`);
  };

  const settingsBarProps: SettingsBarProps = {
    studentIdValue: detection.inputValue,
    major,
    cohort,
    english,
    detectBannerText: detection.bannerText,
    onStudentIdInput: detection.handleInput,
    onMajorChange: (nextMajor) => useProgressStore.getState().setMajor(nextMajor),
    onCohortChange: handleCohortChange,
    onEnglishChange: (nextEnglish) => useProgressStore.getState().setEnglish(nextEnglish),
  };

  return {
    curriculum,
    stats,
    english,
    filter,
    search,
    settingsBarProps,
    setFilter,
    setSearch,
    openCourse,
    handleSetStatus,
    handleElectiveChange,
    handleTickYear1,
    handleResetProgress,
  };
}
