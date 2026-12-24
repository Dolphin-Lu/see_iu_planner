import { useCallback, useMemo, useState } from 'react';
import { ROUTE_HOME } from '~/frontend/constants';
import { usePageReset, useToast } from '~/frontend/hooks';
import type { StudentIdDetection } from '~/frontend/hooks';
import { useProgressStore, useUiStore } from '~/frontend/store';
import type { CourseStatusFilter } from '~/frontend/types/course';
import { calculateProgress, flattenSemesters } from '~/frontend/utils';
import type { SettingsBarProps } from '~/frontend/views/dashboard/components/SettingsBar';
import { buildSemesterTrack, countByStatus, describeTickResult, getCodesToTick, getTickLabel, readSemesterYear } from '~/frontend/views/dashboard/helpers';
import type { SemesterTrackItem, StatusCounts, YearTab } from '~/frontend/views/dashboard/helpers';
import { useCurriculum } from './useCurriculum';
import type { CurriculumData } from './useCurriculum';
import { useYearTabs } from './useYearTabs';
import type { YearChoice } from './useYearTabs';
import type { ProgressStats } from '~/frontend/types/progress';

export interface UseDashboardResult {
  curriculum: CurriculumData;
  stats: ProgressStats;
  track: SemesterTrackItem[];
  counts: StatusCounts;
  yearTabs: YearTab[];
  shownYear: YearChoice;
  chooseYear: (year: YearChoice) => void;
  openSemester: (item: SemesterTrackItem) => void;
  english: string;
  filter: CourseStatusFilter;
  search: string;
  settingsBarProps: SettingsBarProps;
  setFilter: (filter: CourseStatusFilter) => void;
  setSearch: (search: string) => void;
  openCourse: (code: string) => void;
  handleSetStatus: (code: string, status: string) => void;
  handleElectiveChange: (slotCode: string, selectedCode: string) => void;
  tickLabel: string | null;
  handleTickYears: () => void;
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

  const track = useMemo(
    () => buildSemesterTrack(curriculum.semesters, curriculum.major, curriculum.selections, curriculum.statuses),
    [curriculum.semesters, curriculum.major, curriculum.selections, curriculum.statuses],
  );

  const years = useYearTabs(track);
  // Gõ tìm thì tìm trong cả lộ trình, không giới hạn ở năm đang mở.
  const isSearching = search.trim() !== '';
  const shownYear: YearChoice = isSearching ? 'all' : years.activeYear;
  const counts = useMemo(() => {
    const semesters = curriculum.semesters.filter((semester) => shownYear === 'all' || readSemesterYear(semester.semester) === shownYear);
    const courses = flattenSemesters(semesters, curriculum.major, curriculum.selections);
    return countByStatus(courses, curriculum.statuses);
  }, [curriculum, shownYear]);

  const openSemester = (item: SemesterTrackItem) => {
    setSearch('');
    setFilter('all');
    years.openSemester(item);
  };

  const chooseYear = (year: YearChoice) => {
    setSearch('');
    years.setYear(year);
  };

  const handleSetStatus = (code: string, status: string) => {
    years.pinYear();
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

  // Nút tick đậu chạy theo năm đang xem; ở tab "Tất cả" thì ẩn.
  const tickLabel = shownYear === 'all' ? null : getTickLabel(shownYear);
  const handleTickYears = () => {
    if (shownYear === 'all') return;
    years.pinYear();
    const result = getCodesToTick(curriculum.semesters, curriculum.major, curriculum.selections, curriculum.statuses, shownYear);
    useProgressStore.getState().markPassed(result.codes);
    showToast(describeTickResult(result));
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
    track,
    counts,
    yearTabs: years.tabs,
    shownYear,
    chooseYear,
    openSemester,
    english,
    filter,
    search,
    settingsBarProps,
    setFilter,
    setSearch,
    openCourse,
    handleSetStatus,
    handleElectiveChange,
    tickLabel,
    handleTickYears,
    handleResetProgress,
  };
}
