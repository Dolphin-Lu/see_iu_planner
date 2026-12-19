'use client';

import type { Course, CourseStatus, CourseStatusInfo, ResolvedCourse } from '~/types/course';
import { ElectiveSelect } from './ElectiveSelect';

interface StatusStyle {
  borderClass: string;
  badgeClass: string;
  badgeText: string;
}

const STATUS_STYLES: Record<CourseStatus, StatusStyle> = {
  passed: {
    borderClass: 'border-success-border bg-success-soft/50',
    badgeClass: 'bg-success-soft text-success',
    badgeText: 'Đã đậu',
  },
  failed: {
    borderClass: 'border-danger-border bg-danger-soft/60',
    badgeClass: 'bg-danger-soft text-danger',
    badgeText: 'Bị rớt – Học lại',
  },
  eligible: {
    borderClass: 'border-info-border bg-info-soft/40',
    badgeClass: 'bg-info-soft text-info',
    badgeText: 'Đủ ĐK học',
  },
  locked: {
    borderClass: 'border-muted-border bg-muted-soft/70 opacity-95',
    badgeClass: 'bg-muted-soft text-muted',
    badgeText: 'Chưa đủ ĐK',
  },
};

const PREREQ_CHIP_CLASSES: Record<string, string> = {
  passed: 'bg-success-soft text-success',
  failed: 'bg-warning-soft text-warning font-semibold',
  none: 'bg-muted-soft text-muted',
};

const STATUS_BUTTONS: { target: string; label: string }[] = [
  { target: 'none', label: 'Chưa' },
  { target: 'passed', label: 'Đậu' },
  { target: 'failed', label: 'Rớt' },
];

function getToggleClass(userStatus: string, target: string): string {
  if (userStatus !== target) return 'text-text-muted hover:bg-border';
  if (target === 'passed') return 'bg-success text-on-accent shadow-sm';
  if (target === 'failed') return 'bg-danger text-on-accent shadow-sm';
  return 'bg-accent text-on-accent shadow-sm';
}

interface CourseCardProps {
  course: ResolvedCourse;
  info: CourseStatusInfo;
  getUserStatus: (code: string) => string;
  electivePool: Course[];
  selectedElective: string;
  isGeneralSlot: boolean;
  onSetStatus: (code: string, status: string) => void;
  onElectiveChange: (slotCode: string, selectedCode: string) => void;
  onOpenDetail: (code: string) => void;
}

export function CourseCard({
  course,
  info,
  getUserStatus,
  electivePool,
  selectedElective,
  isGeneralSlot,
  onSetStatus,
  onElectiveChange,
  onOpenDetail,
}: CourseCardProps) {
  const style = STATUS_STYLES[info.status];
  const prereqs = course.prereq || [];
  const coreqs = course.coreq || [];
  const creditText = course.nonCredit ? 'Không tính TC' : `${course.credits} TC`;
  const hasPrereq = prereqs.length > 0;
  const hasCoreq = coreqs.length > 0;
  const isLocked = info.status === 'locked';
  const hasFailedPrereq = info.failedPrereqs.length > 0;
  const showFailedNote = hasFailedPrereq && info.status === 'eligible';
  const cardClassName = `course-card rounded-xl border p-3.5 flex flex-col justify-between ${style.borderClass}`;
  const badgeClassName = `text-[11px] font-semibold px-2 py-0.5 rounded-full ${style.badgeClass}`;

  const renderPrereq = (code: string) => {
    const prereqStatus = getUserStatus(code);
    const chipClass = PREREQ_CHIP_CLASSES[prereqStatus] || PREREQ_CHIP_CLASSES.none;
    const label = prereqStatus === 'failed' ? `${code} (Đã học - Rớt)` : code;
    const chipClassName = `inline-block px-1.5 py-0.5 rounded ${chipClass} font-medium mr-1 mt-0.5`;
    return (
      <span key={code} className={chipClassName}>
        {label}
      </span>
    );
  };

  const renderCoreq = (code: string) => {
    return (
      <span key={code} className="inline-block px-1.5 py-0.5 rounded bg-warning-soft text-warning font-medium mr-1 mt-0.5">
        {code}
      </span>
    );
  };

  const renderStatusButton = (button: { target: string; label: string }) => {
    const toggleClass = getToggleClass(info.userStatus, button.target);
    const className = `status-btn px-2 py-1 rounded-md text-[11px] font-semibold transition ${toggleClass}`;
    const handleClick = () => onSetStatus(course.code, button.target);
    return (
      <button key={button.target} data-code={course.code} data-status={button.target} className={className} onClick={handleClick}>
        {button.label}
      </button>
    );
  };

  return (
    <div className={cardClassName}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-primary">{course.code}</span>
              <span className="text-[11px] text-text-muted font-medium">{creditText}</span>
              {course.isSlot ? (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary-soft text-primary">{course.slotCode}</span>
              ) : null}
            </div>
            <h3 className="text-sm font-semibold text-text leading-snug mt-0.5">{course.name}</h3>
          </div>
          <div className="shrink-0">
            <span className={badgeClassName}>{style.badgeText}</span>
          </div>
        </div>
        {course.isSlot ? (
          <ElectiveSelect
            slotCode={course.slotCode || ''}
            isGeneral={isGeneralSlot}
            pool={electivePool}
            selectedCode={selectedElective}
            onChange={onElectiveChange}
          />
        ) : null}
        {hasPrereq ? (
          <div className="text-[11px] text-text-muted mt-2">
            <span className="font-semibold text-text">Tiên quyết:</span>{' '}
            {prereqs.map(renderPrereq)}
          </div>
        ) : null}
        {hasCoreq ? (
          <div className="text-[11px] text-text-muted mt-1">
            <span className="font-semibold text-text">Song hành:</span>{' '}
            {coreqs.map(renderCoreq)}
          </div>
        ) : null}
        {isLocked ? (
          <div className="text-[11px] text-text-muted mt-1.5">
            <span className="font-semibold">Chưa học tiên quyết:</span> {info.missing.join(', ')}
          </div>
        ) : null}
        {showFailedNote ? (
          <div className="text-[11px] text-warning mt-1.5">
            <span className="font-semibold">Lưu ý:</span> Đã học nhưng rớt {info.failedPrereqs.join(', ')} (vẫn được đăng ký môn này)
          </div>
        ) : null}
      </div>

      <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between gap-2">
        <div className="inline-flex items-center bg-surface-muted p-0.5 rounded-lg border border-border">
          {STATUS_BUTTONS.map(renderStatusButton)}
        </div>
        <button
          data-code={course.code}
          className="detail-btn text-xs font-semibold text-primary hover:text-accent hover:underline shrink-0"
          onClick={() => onOpenDetail(course.code)}
        >
          Chi tiết →
        </button>
      </div>
    </div>
  );
}
