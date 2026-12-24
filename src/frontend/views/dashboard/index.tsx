'use client';

import { MainLayout } from '~/frontend/layouts/MainLayout';
import type { HeaderProps } from '~/frontend/layouts/MainLayout';
import type { StudentIdDetection } from '~/frontend/hooks';
import { CourseModal } from './components/CourseModal';
import { CurriculumGrid } from './components/CurriculumGrid';
import { EnglishNotice } from './components/EnglishNotice';
import { RetakeBanner } from './components/RetakeBanner';
import { SearchFilterBar } from './components/SearchFilterBar';
import { ProgressHero } from './components/ProgressHero';
import { YearTabs } from './components/YearTabs';
import { useDashboard } from './hooks';

interface DashboardViewProps {
  headerProps: HeaderProps;
  detection: StudentIdDetection;
}

export function DashboardView({ headerProps, detection }: DashboardViewProps) {
  const dashboard = useDashboard(detection);
  const curriculum = dashboard.curriculum;

  return (
    <>
      <MainLayout isHidden={false} headerProps={headerProps} hero={<ProgressHero stats={dashboard.stats} track={dashboard.track} settings={dashboard.settingsBarProps} onOpenSemester={dashboard.openSemester} />}>
        <EnglishNotice english={dashboard.english} />
        <RetakeBanner failedCourses={dashboard.stats.failedCourses} onOpenCourse={dashboard.openCourse} />
        <SearchFilterBar
          search={dashboard.search}
          filter={dashboard.filter}
          counts={dashboard.counts}
          yearTabs={<YearTabs tabs={dashboard.yearTabs} active={dashboard.shownYear} onChange={dashboard.chooseYear} />}
          onSearchChange={dashboard.setSearch}
          onFilterChange={dashboard.setFilter}
          tickLabel={dashboard.tickLabel}
          onTickYears={dashboard.handleTickYears}
          onResetProgress={dashboard.handleResetProgress}
        />
        <CurriculumGrid
          semesters={curriculum.semesters}
          major={curriculum.major}
          statuses={curriculum.statuses}
          selections={curriculum.selections}
          filter={dashboard.filter}
          search={dashboard.search}
          activeYear={dashboard.shownYear}
          onSetStatus={dashboard.handleSetStatus}
          onElectiveChange={dashboard.handleElectiveChange}
          onOpenDetail={dashboard.openCourse}
        />
      </MainLayout>
      <CourseModal />
    </>
  );
}
