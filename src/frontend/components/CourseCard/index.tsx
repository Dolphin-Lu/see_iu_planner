'use client';

import { Icon } from '~/frontend/components/Icon';
import { STATUS_BUTTONS } from '~/frontend/constants';
import type { Course, CourseStatusInfo, ResolvedCourse } from '~/frontend/types/course';
import { getUserStatus, pickCourseIcon } from '~/frontend/utils';
import { ElectiveSelect } from './components/ElectiveSelect';
import { PREREQ_CHIP_CLASSES, STATUS_STYLES } from './constants';
import { getToggleClass } from './helpers';

interface CourseCardProps {
  course: ResolvedCourse;
  info: CourseStatusInfo;
  statuses: Record<string, string>;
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
  statuses,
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
  const iconName = course.isSlot ? 'plus' : pickCourseIcon(course.code, course.name);
  const prereqLabel = isLocked ? 'Cần học trước' : 'Tiên quyết';
  const nameClass = isLocked ? 'text-text-muted' : 'text-text';

  const renderPrereq = (code: string) => {
    const prereqStatus = getUserStatus(statuses, code);
    const chipClass = PREREQ_CHIP_CLASSES[prereqStatus] || PREREQ_CHIP_CLASSES.none;
    const label = prereqStatus === 'failed' ? `${code} (Đã học - Rớt)` : code;
    const chipClassName = `inline-block px-2 py-0.5 rounded-full ${chipClass} font-medium`;
    return (
      <span key={code} className={chipClassName}>
        {label}
      </span>
    );
  };

  const renderCoreq = (code: string) => {
    return (
      <span key={code} className="inline-block px-2 py-0.5 rounded-full bg-warning-soft text-warning font-medium">
        {code}
      </span>
    );
  };

  const renderStatusButton = (button: { target: string; label: string }) => {
    const toggleClass = getToggleClass(info.userStatus, button.target);
    const className = `status-btn h-8 px-3 rounded-full text-xs font-semibold transition ${toggleClass}`;
    const handleClick = () => onSetStatus(course.code, button.target);
    return (
      <button key={button.target} type="button" aria-pressed={info.userStatus === button.target} data-code={course.code} data-status={button.target} className={className} onClick={handleClick}>
        {button.label}
      </button>
    );
  };

  return (
    <div className="course-card flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3 px-4 py-3">
      <span title={style.badgeText} className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${style.badgeClass}`}>
        <Icon name={style.iconName ?? iconName} className="w-5 h-5" />
        <span className="sr-only">{style.badgeText}</span>
      </span>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold leading-5">
          <button type="button" data-code={course.code} className={`detail-btn text-left hover:underline ${nameClass}`} onClick={() => onOpenDetail(course.code)}>
            {course.name}
          </button>
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
          <span>
            {course.code}, {creditText}
          </span>
          {hasPrereq && (
            <span className="inline-flex flex-wrap items-center gap-1">
              {prereqLabel} {prereqs.map(renderPrereq)}
            </span>
          )}
          {hasCoreq && (
            <span className="inline-flex flex-wrap items-center gap-1">
              Song hành {coreqs.map(renderCoreq)}
            </span>
          )}
        </div>
        {showFailedNote && <p className="mt-1 text-xs text-warning">Đã học nhưng rớt {info.failedPrereqs.join(', ')}, vẫn được đăng ký môn này.</p>}
        {course.isSlot && (
          <ElectiveSelect
            slotCode={course.slotCode || ''}
            isGeneral={isGeneralSlot}
            pool={electivePool}
            selectedCode={selectedElective}
            onChange={onElectiveChange}
          />
        )}
      </div>

      <div className="w-full sm:w-auto pl-14 sm:pl-0 shrink-0">
        <div role="group" aria-label={`Trạng thái ${course.name}`} className="inline-flex items-center gap-0.5 rounded-full bg-surface-muted p-1">
          {STATUS_BUTTONS.map(renderStatusButton)}
        </div>
      </div>
    </div>
  );
}
