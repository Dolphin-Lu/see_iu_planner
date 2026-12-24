import { REQUIRED_CREDITS } from '~/frontend/constants';
import type { ProgressStats } from '~/frontend/types/progress';
import type { SemesterTrackItem } from '~/frontend/views/dashboard/helpers';
import { SettingsBar } from '~/frontend/views/dashboard/components/SettingsBar';
import type { SettingsBarProps } from '~/frontend/views/dashboard/components/SettingsBar';
import { SemesterTrack } from '~/frontend/views/dashboard/components/SemesterTrack';

interface ProgressHeroProps {
  stats: ProgressStats;
  track: SemesterTrackItem[];
  settings: SettingsBarProps;
  onOpenSemester: (item: SemesterTrackItem) => void;
}

export function ProgressHero({ stats, track, settings, onOpenSemester }: ProgressHeroProps) {
  const failedCount = stats.failedCourses.length;
  const isDone = stats.remainingCredits === 0;

  return (
    <section className="bg-primary text-on-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-6">
        <SettingsBar {...settings} />
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              {isDone ? (
                'Bạn đã đủ tín chỉ tốt nghiệp'
              ) : (
                <>
                  Còn <span id="statRemainingCredits">{stats.remainingCredits}</span> tín chỉ nữa là tốt nghiệp
                </>
              )}
            </h2>
            <p className="mt-2 text-sm text-on-primary-muted">
              Đã đậu <strong id="statPassedCount" className="text-on-primary">{stats.passedCount}</strong> môn. Có{' '}
              <strong id="statEligible" className="text-on-primary">{stats.eligibleCount}</strong> môn tính tín chỉ đăng ký được ngay.
              {failedCount > 0 && (
                <span id="statFailedHint">
                  {' '}
                  Cần học lại <strong id="statFailedCount" className="text-on-primary">{failedCount}</strong> môn (<span id="statFailedCredits">{stats.failedCredits}</span> tín chỉ).
                </span>
              )}
            </p>
          </div>
          <p className="text-sm text-on-primary-muted">
            <span id="statCompletedCredits" className="text-2xl font-bold text-on-primary">
              {stats.completedCredits}
            </span>
            /{REQUIRED_CREDITS} tín chỉ (<span id="statPercent">{stats.percent}</span>%)
          </p>
        </div>
        <SemesterTrack items={track} percent={stats.percent} onOpen={onOpenSemester} />
      </div>
    </section>
  );
}
