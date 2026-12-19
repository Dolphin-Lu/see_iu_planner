'use client';

import { MainLayout } from '~/frontend/layouts/MainLayout';
import type { HeaderProps } from '~/frontend/layouts/MainLayout';
import type { StudentIdDetection } from '~/frontend/hooks';
import { CourseModal } from './components/CourseModal';
import { CurriculumGrid } from './components/CurriculumGrid';
import { EnglishNotice } from './components/EnglishNotice';
import { RetakeBanner } from './components/RetakeBanner';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SettingsBar } from './components/SettingsBar';
import { StatsCards } from './components/StatsCards';
import { useDashboard } from './hooks';

interface DashboardViewProps {
  headerProps: HeaderProps;
  detection: StudentIdDetection;
}

export function DashboardView({ headerProps, detection }: DashboardViewProps) {
  const dashboard = useDashboard(detection);
  const curriculum = dashboard.curriculum;

  return (
    <div className="flex-1 flex flex-col landing-fade-in">
      <MainLayout isHidden={false} headerProps={headerProps}>
        <SettingsBar {...dashboard.settingsBarProps} />
        <EnglishNotice english={dashboard.english} />
        <StatsCards stats={dashboard.stats} />
        <RetakeBanner failedCourses={dashboard.stats.failedCourses} onOpenCourse={dashboard.openCourse} />
        <SearchFilterBar
          search={dashboard.search}
          filter={dashboard.filter}
          onSearchChange={dashboard.setSearch}
          onFilterChange={dashboard.setFilter}
          onTickYear1={dashboard.handleTickYear1}
          onResetProgress={dashboard.handleResetProgress}
        />
        <CurriculumGrid
          semesters={curriculum.semesters}
          major={curriculum.major}
          statuses={curriculum.statuses}
          selections={curriculum.selections}
          filter={dashboard.filter}
          search={dashboard.search}
          onSetStatus={dashboard.handleSetStatus}
          onElectiveChange={dashboard.handleElectiveChange}
          onOpenDetail={dashboard.openCourse}
        />
      </MainLayout>
      <CourseModal />
    </div>
  );
}
