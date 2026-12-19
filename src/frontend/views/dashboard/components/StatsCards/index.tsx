import { ProgressBar } from '~/frontend/components/ui';
import type { ProgressStats } from '~/frontend/types/progress';

interface StatsCardsProps {
  stats: ProgressStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const failedCount = stats.failedCourses.length;
  const hasFailed = failedCount > 0;
  const failedHint = hasFailed ? `Cần đăng ký học lại ${failedCount} môn` : 'Không có môn bị rớt';
  const failedNumberClass = hasFailed ? 'text-danger' : 'text-primary';
  const failedHintClass = hasFailed ? 'text-danger' : 'text-text-muted';
  const failedNumberClassName = `text-3xl font-extrabold ${failedNumberClass}`;
  const failedHintClassName = `mt-1 text-xs font-medium ${failedHintClass}`;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-surface rounded-card p-5 border border-border shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Tín chỉ tích lũy</span>
          <span className="p-2 rounded-cell bg-accent-soft text-accent-text">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span id="statCompletedCredits" className="text-3xl font-extrabold text-accent-text">
            {stats.completedCredits}
          </span>
          <span className="text-sm text-text-muted">
            / 152 TC (<span id="statPercent">{stats.percent}</span>%)
          </span>
        </div>
        <ProgressBar id="progressBar" percent={stats.percent} />
      </div>

      <div className="bg-surface rounded-card p-5 border border-border shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Môn đã đậu (Passed)</span>
          <span className="p-2 rounded-cell bg-surface-muted text-text-muted">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span id="statPassedCount" className="text-3xl font-extrabold text-primary">
            {stats.passedCount}
          </span>
          <span className="text-sm text-text-muted">môn học</span>
        </div>
        <p className="mt-1 text-xs text-text-muted">
          Còn lại: <strong id="statRemainingCredits">{stats.remainingCredits}</strong> tín chỉ
        </p>
      </div>

      <div className="bg-surface rounded-card p-5 border border-border shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Môn bị rớt (Failed)</span>
          <span className="p-2 rounded-cell bg-surface-muted text-text-muted">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span id="statFailedCount" className={failedNumberClassName}>
            {failedCount}
          </span>
          <span className="text-sm text-text-muted">
            môn (<span id="statFailedCredits">{stats.failedCredits}</span> TC học lại)
          </span>
        </div>
        <p className={failedHintClassName} id="statFailedHint">
          {failedHint}
        </p>
      </div>

      <div className="bg-surface rounded-card p-5 border border-border shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Đủ điều kiện học</span>
          <span className="p-2 rounded-cell bg-surface-muted text-text-muted">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span id="statEligible" className="text-3xl font-extrabold text-info">
            {stats.eligibleCount}
          </span>
          <span className="text-sm text-text-muted">môn học</span>
        </div>
        <p className="mt-1 text-xs text-text-muted">Đã học đủ môn tiên quyết (kể cả rớt)</p>
      </div>
    </section>
  );
}
