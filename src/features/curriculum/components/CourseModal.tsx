'use client';

import { Modal } from '~/components/ui/Modal';
import { useEscapeToClose } from '~/lib/useEscapeToClose';
import { progressStore } from '~/features/progress/hooks/useProgress';
import { CurriculumCatalog } from '../domain/CurriculumCatalog';
import { useCurriculum } from '../hooks/useCurriculum';

const PANEL_CLASS =
  'bg-surface rounded-2xl max-w-lg w-full shadow-modal border border-border overflow-hidden animate-[fadeIn_0.15s_ease-out]';

const PREREQ_CHIP_CLASSES: Record<string, string> = {
  passed: 'bg-success-soft text-success',
  failed: 'bg-warning-soft text-warning',
  none: 'bg-muted-soft text-muted',
};

const PREREQ_SUFFIXES: Record<string, string> = {
  passed: ' (Đậu)',
  failed: ' (Đã học - Rớt)',
  none: ' (Chưa học)',
};

const TOGGLE_BASE = 'modal-status-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition';

const TOGGLE_ACTIVE_CLASSES: Record<string, string> = {
  passed: 'bg-success text-on-accent shadow-sm',
  failed: 'bg-danger text-on-accent shadow-sm',
  none: 'bg-primary text-on-primary shadow-sm',
};

const TOGGLE_BUTTONS: { target: string; label: string }[] = [
  { target: 'none', label: 'Chưa học' },
  { target: 'passed', label: 'Đã đậu' },
  { target: 'failed', label: 'Bị rớt' },
];

interface CourseModalProps {
  code: string | null;
  onClose: () => void;
}

export function CourseModal({ code, onClose }: CourseModalProps) {
  const curriculum = useCurriculum();
  const course = curriculum.allCourses.find((item) => item.code === code);
  const isOpen = Boolean(code && course);
  useEscapeToClose(isOpen, onClose);
  const userStatus = code ? curriculum.eligibility.getUserStatus(code) : 'none';
  const unlocks = curriculum.allCourses.filter((item) => (item.prereq || []).includes(code || ''));
  const prereqs = course ? course.prereq || [] : [];
  const coreqs = course ? course.coreq || [] : [];
  const creditCount = course ? course.credits : 0;
  const isNonCredit = Boolean(course && course.nonCredit);
  const creditText = isNonCredit ? 'Môn điều kiện' : `${creditCount} tín chỉ`;
  const metaText = course ? `${course.semester} • ${creditText}` : '';
  const description = code ? CurriculumCatalog.getDescription(code) : '';

  const handleStatusClick = (target: string) => {
    if (!code) return;
    progressStore.setCourseStatus(code, target);
  };

  const renderPrereq = (prereqCode: string) => {
    const prereqStatus = curriculum.eligibility.getUserStatus(prereqCode);
    const chipClass = PREREQ_CHIP_CLASSES[prereqStatus] || PREREQ_CHIP_CLASSES.none;
    const suffix = PREREQ_SUFFIXES[prereqStatus] || PREREQ_SUFFIXES.none;
    return (
      <span key={prereqCode} className={`text-xs px-2 py-1 rounded-lg font-semibold ${chipClass}`}>
        {prereqCode}
        {suffix}
      </span>
    );
  };

  const renderCoreq = (coreqCode: string) => {
    return (
      <span key={coreqCode} className="text-xs px-2 py-1 rounded-lg font-semibold bg-warning-soft text-warning">
        {coreqCode}
      </span>
    );
  };

  const renderUnlock = (unlock: { code: string; name: string }, index: number) => {
    return (
      <span key={`${unlock.code}-${index}`} className="text-xs px-2 py-1 rounded-lg font-semibold bg-primary-soft text-primary">
        {unlock.code} – {unlock.name}
      </span>
    );
  };

  const renderToggle = (button: { target: string; label: string }) => {
    const isActive = button.target === userStatus;
    const activeClass = TOGGLE_ACTIVE_CLASSES[button.target];
    const stateClass = isActive ? activeClass : 'text-text-muted hover:bg-border';
    return (
      <button key={button.target} data-status={button.target} className={`${TOGGLE_BASE} ${stateClass}`} onClick={() => handleStatusClick(button.target)}>
        {button.label}
      </button>
    );
  };

  return (
    <Modal id="courseModal" isOpen={isOpen} panelClassName={PANEL_CLASS} onBackdropClick={onClose}>
      <div className="bg-primary text-on-primary px-6 py-4 flex items-start justify-between gap-4">
        <div>
          <span id="modalCode" className="text-xs font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-on-primary/15 border border-on-primary/30 text-on-primary">
            {course ? course.code : ''}
          </span>
          <h3 id="modalTitle" className="text-lg font-bold mt-1.5">
            {course ? course.name : ''}
          </h3>
          <p id="modalMeta" className="text-xs text-on-primary-muted mt-0.5">
            {metaText}
          </p>
        </div>
        <button id="closeModalBtn" onClick={onClose} className="p-1.5 rounded-lg hover:bg-on-primary/10 text-on-primary-muted hover:text-on-primary">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-6 space-y-4 text-sm">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-1">Mô tả môn học (Handbook 2024)</h4>
          <p id="modalDesc" className="text-text leading-relaxed">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
          <div className="bg-surface-muted rounded-xl p-3 border border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-danger mb-1.5">Môn tiên quyết (Prerequisites)</h4>
            <div id="modalPrereq" className="flex flex-wrap gap-1.5">
              {prereqs.length > 0 ? prereqs.map(renderPrereq) : <span className="text-xs text-text-muted">Không có</span>}
            </div>
          </div>
          <div className="bg-surface-muted rounded-xl p-3 border border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-warning mb-1.5">Môn song hành (Co-requisites)</h4>
            <div id="modalCoreq" className="flex flex-wrap gap-1.5">
              {coreqs.length > 0 ? coreqs.map(renderCoreq) : <span className="text-xs text-text-muted">Không có</span>}
            </div>
          </div>
        </div>

        <div className="bg-primary-soft rounded-xl p-3 border border-primary-soft">
          <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-1.5">Mở khóa các môn tiếp theo (Rớt vẫn tính đã học)</h4>
          <div id="modalUnlocks" className="flex flex-wrap gap-1.5">
            {unlocks.length > 0 ? (
              unlocks.map(renderUnlock)
            ) : (
              <span className="text-xs text-text-muted">Chưa có môn nào yêu cầu tiên quyết trực tiếp</span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="flex items-center gap-1.5 bg-surface-muted p-1 rounded-xl" id="modalStatusToggle">
            {TOGGLE_BUTTONS.map(renderToggle)}
          </div>
          <button
            id="modalCloseFooterBtn"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-text bg-surface-muted hover:bg-border transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </Modal>
  );
}
