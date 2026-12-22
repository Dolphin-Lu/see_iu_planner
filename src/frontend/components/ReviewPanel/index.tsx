'use client';

import { COURSE_CATEGORIES } from '~/shared/types/extraction';
import type { CourseCategory, CurriculumCourse, ExtractionData, TimetableSession } from '~/shared/types/extraction';
import { MAX_CODE_LENGTH } from '~/shared/constants/courseCode';
import { isSlotInGrid } from '~/shared/utils/timetableRules';
import {
  CATEGORY_LABELS,
  KIND_LABELS,
  TIMETABLE_MAX_DAY,
  TIMETABLE_MAX_PERIOD,
  TIMETABLE_MAX_PERIOD_COUNT,
  TIMETABLE_MIN_DAY,
} from '~/frontend/constants';
import { buildDisplayWarnings, findCourseWarnings, getDayLabel, getReviewBlocker, isValidCourseCode, parseBoundedInt, sortSemestersByOrder } from '~/frontend/utils';
import type { UseReviewDraftResult } from '~/frontend/hooks';
import { CodeListInput } from './components/CodeListInput';

interface ReviewPanelProps {
  data: ExtractionData;
  review: UseReviewDraftResult;
  onConfirm: () => void;
  onReupload: () => void;
  confirmLabel?: string;
}

const INPUT_CLASS = 'h-10 w-full rounded-button border border-border bg-surface px-2 text-sm text-text';
const INVALID_INPUT_CLASS = 'h-10 w-full rounded-button border-2 border-danger bg-danger-soft px-2 text-sm text-text';
const DAY_OPTIONS: number[] = Array.from({ length: TIMETABLE_MAX_DAY - TIMETABLE_MIN_DAY + 1 }, (_unused, offset) => TIMETABLE_MIN_DAY + offset);
const HEAD_CELL_CLASS = 'px-2 py-2 text-left text-xs font-semibold text-text-muted';
const DELETE_CLASS = 'h-10 px-3 rounded-button border border-danger-border text-danger text-xs font-semibold hover:bg-danger-soft transition';

function CurriculumRow(props: { semesterOrder: number; courseIndex: number; course: CurriculumCourse; warnings: string[]; review: UseReviewDraftResult }) {
  const { course, review, semesterOrder, courseIndex } = props;
  const rowWarnings = findCourseWarnings(course.code, props.warnings);
  const isSuspect = rowWarnings.length > 0;
  const isCodeEditable = course.codeInvalid === true || course.hasNoCode === true;
  const isCodeValid = course.code === '' || isValidCourseCode(course.code);
  const rowClass = isSuspect ? 'bg-warning-soft' : '';
  const codeInputClass = isCodeValid ? INPUT_CLASS : INVALID_INPUT_CLASS;
  const warningText = rowWarnings.join(' ');
  const label = course.code || `môn ${courseIndex + 1} của học kỳ ${semesterOrder}`;

  const handleCredits = (value: string) => {
    const parsed = Number(value);
    const safe = Number.isNaN(parsed) ? 0 : parsed;
    review.editCourse(semesterOrder, courseIndex, { credits: safe });
  };

  const handleCode = (value: string) => {
    const cleaned = value.replace(/\s/g, '').toUpperCase();
    review.editCourse(semesterOrder, courseIndex, { code: cleaned });
  };

  return (
    <tr className={`border-t border-border ${rowClass}`} title={warningText}>
      <td className="px-2 py-1 text-sm text-text-muted">{semesterOrder}</td>
      <td className="px-2 py-1 text-sm font-semibold text-text whitespace-nowrap">
        {!isCodeEditable && course.code}
        {course.hasNoCode && course.code === '' && <span className="mr-1 rounded-button bg-surface-muted px-2 py-0.5 text-micro font-bold text-text-muted">Không mã</span>}
        {course.isElectiveSlot && <span className="ml-1 rounded-button bg-surface-muted px-2 py-0.5 text-micro font-bold text-text-muted">Tự chọn</span>}
        {isCodeEditable && (
          <input
            aria-label={`Mã môn ${label}`}
            aria-invalid={!isCodeValid}
            placeholder="VD: EE101"
            maxLength={MAX_CODE_LENGTH}
            className={codeInputClass}
            value={course.code}
            onChange={(event) => handleCode(event.target.value)}
          />
        )}
        {isSuspect && <span className="ml-1 text-micro font-bold text-warning">Nghi sai</span>}
      </td>
      <td className="px-2 py-1 min-w-48">
        <input aria-label={`Tên ${label}`} className={INPUT_CLASS} value={course.name} onChange={(event) => review.editCourse(semesterOrder, courseIndex, { name: event.target.value })} />
      </td>
      <td className="px-2 py-1 min-w-20">
        <input aria-label={`Tín chỉ ${label}`} type="number" min={0} max={12} className={INPUT_CLASS} value={course.credits} onChange={(event) => handleCredits(event.target.value)} />
      </td>
      <td className="px-2 py-1 min-w-40">
        <select
          aria-label={`Nhóm ${label}`}
          className={INPUT_CLASS}
          value={course.category}
          onChange={(event) => review.editCourse(semesterOrder, courseIndex, { category: event.target.value as CourseCategory })}
        >
          {COURSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </td>
      <td className="px-2 py-1 min-w-36">
        <CodeListInput label={`Tiên quyết ${label}`} initialCodes={course.prerequisites} onChange={(codes) => review.editCourse(semesterOrder, courseIndex, { prerequisites: codes })} />
      </td>
      <td className="px-2 py-1 min-w-36">
        <CodeListInput label={`Song hành ${label}`} initialCodes={course.corequisites} onChange={(codes) => review.editCourse(semesterOrder, courseIndex, { corequisites: codes })} />
      </td>
      <td className="px-2 py-1">
        <button type="button" className={DELETE_CLASS} onClick={() => review.removeCourse(semesterOrder, courseIndex)}>
          Xóa
        </button>
      </td>
    </tr>
  );
}

function CurriculumTable(props: { data: ExtractionData; review: UseReviewDraftResult }) {
  const rawSemesters = props.data.curriculum?.semesters ?? [];
  const semesters = sortSemestersByOrder(rawSemesters);
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface">
      <table className="w-full min-w-4xl">
        <thead className="bg-surface-muted">
          <tr>
            <th className={HEAD_CELL_CLASS}>HK</th>
            <th className={HEAD_CELL_CLASS}>Mã</th>
            <th className={HEAD_CELL_CLASS}>Tên môn</th>
            <th className={HEAD_CELL_CLASS}>TC</th>
            <th className={HEAD_CELL_CLASS}>Nhóm</th>
            <th className={HEAD_CELL_CLASS}>Tiên quyết</th>
            <th className={HEAD_CELL_CLASS}>Song hành</th>
            <th className={HEAD_CELL_CLASS}></th>
          </tr>
        </thead>
        <tbody>
          {semesters.flatMap((semester) =>
            semester.courses.map((course, courseIndex) => (
              <CurriculumRow key={`${semester.order}-${courseIndex}`} semesterOrder={semester.order} courseIndex={courseIndex} course={course} warnings={props.data.warnings} review={props.review} />
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}

function TimetableRow(props: { session: TimetableSession; index: number; warnings: string[]; review: UseReviewDraftResult }) {
  const { session, index, review } = props;
  const label = session.courseCode || `buổi ${index + 1}`;
  const isCodeValid = isValidCourseCode(session.courseCode);
  const rowWarnings = findCourseWarnings(session.courseCode, props.warnings);
  const isOutside = !isSlotInGrid(session);
  const rowClass = rowWarnings.length > 0 || isOutside ? 'bg-warning-soft' : '';
  const codeClass = isCodeValid || isOutside ? INPUT_CLASS : INVALID_INPUT_CLASS;

  const handleCode = (value: string) => {
    const cleaned = value.replace(/\s/g, '').toUpperCase();
    review.editSession(index, { courseCode: cleaned });
  };

  const handleDay = (value: string) => {
    const day = parseBoundedInt(value, TIMETABLE_MIN_DAY, TIMETABLE_MAX_DAY, session.dayOfWeek);
    review.editSession(index, { dayOfWeek: day });
  };

  const handleStartPeriod = (value: string) => {
    const period = parseBoundedInt(value, 1, TIMETABLE_MAX_PERIOD, session.startPeriod);
    review.editSession(index, { startPeriod: period });
  };

  const handlePeriodCount = (value: string) => {
    const count = parseBoundedInt(value, 1, TIMETABLE_MAX_PERIOD_COUNT, session.periodCount);
    review.editSession(index, { periodCount: count });
  };

  return (
    <tr className={`border-t border-border ${rowClass}`} title={rowWarnings.join(' ')}>
      <td className="px-2 py-1 min-w-36">
        <input
          aria-label={`Mã môn ${label}`}
          aria-invalid={!isCodeValid}
          placeholder="VD: EE101"
          maxLength={MAX_CODE_LENGTH}
          className={codeClass}
          value={session.courseCode}
          onChange={(event) => handleCode(event.target.value)}
        />
        {isOutside && <span className="block text-micro font-bold text-warning">Chưa xếp được (ngoài lưới)</span>}
      </td>
      <td className="px-2 py-1 min-w-48">
        <input aria-label={`Tên ${label}`} className={INPUT_CLASS} value={session.courseName} onChange={(event) => review.editSession(index, { courseName: event.target.value })} />
      </td>
      <td className="px-2 py-1 min-w-32">
        <select aria-label={`Thứ ${label}`} className={INPUT_CLASS} value={session.dayOfWeek} onChange={(event) => handleDay(event.target.value)}>
          {DAY_OPTIONS.map((day) => (
            <option key={day} value={day}>
              {getDayLabel(day)}
            </option>
          ))}
        </select>
      </td>
      <td className="px-2 py-1 min-w-20">
        <input aria-label={`Tiết bắt đầu ${label}`} type="number" min={1} max={TIMETABLE_MAX_PERIOD} className={INPUT_CLASS} value={session.startPeriod} onChange={(event) => handleStartPeriod(event.target.value)} />
      </td>
      <td className="px-2 py-1 min-w-20">
        <input aria-label={`Số tiết ${label}`} type="number" min={1} max={TIMETABLE_MAX_PERIOD_COUNT} className={INPUT_CLASS} value={session.periodCount} onChange={(event) => handlePeriodCount(event.target.value)} />
      </td>
      <td className="px-2 py-1 min-w-28">
        <input aria-label={`Phòng ${label}`} className={INPUT_CLASS} value={session.room ?? ''} onChange={(event) => review.editSession(index, { room: event.target.value || null })} />
      </td>
      <td className="px-2 py-1 min-w-40">
        <input aria-label={`Ngày bắt đầu ${label}`} type="date" className={INPUT_CLASS} value={session.startDate ?? ''} onChange={(event) => review.editSession(index, { startDate: event.target.value || null })} />
      </td>
      <td className="px-2 py-1 min-w-40">
        <input aria-label={`Ngày kết thúc ${label}`} type="date" className={INPUT_CLASS} value={session.endDate ?? ''} onChange={(event) => review.editSession(index, { endDate: event.target.value || null })} />
      </td>
      <td className="px-2 py-1">
        <button type="button" className={DELETE_CLASS} onClick={() => review.removeSession(index)}>
          Xóa
        </button>
      </td>
    </tr>
  );
}

function TimetableTable(props: { data: ExtractionData; review: UseReviewDraftResult }) {
  const sessions = props.data.timetable?.sessions ?? [];
  const termValue = props.data.timetable?.term ?? '';
  const unplaced = props.data.timetable?.unplaced ?? [];
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-text">
        Học kỳ / năm học (hiện dưới tiêu đề)
        <input className={`${INPUT_CLASS} mt-1`} value={termValue} placeholder="VD: Học kỳ 2 • Năm học 2026 - 2027" onChange={(event) => props.review.editTerm(event.target.value)} />
      </label>
      <div className="overflow-x-auto rounded-card border border-border bg-surface">
        <table className="w-full min-w-5xl">
          <thead className="bg-surface-muted">
            <tr>
              <th className={HEAD_CELL_CLASS}>Mã môn</th>
              <th className={HEAD_CELL_CLASS}>Tên môn</th>
              <th className={HEAD_CELL_CLASS}>Thứ</th>
              <th className={HEAD_CELL_CLASS}>Tiết bắt đầu</th>
              <th className={HEAD_CELL_CLASS}>Số tiết</th>
              <th className={HEAD_CELL_CLASS}>Phòng</th>
              <th className={HEAD_CELL_CLASS}>Ngày bắt đầu</th>
              <th className={HEAD_CELL_CLASS}>Ngày kết thúc</th>
              <th className={HEAD_CELL_CLASS}></th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session, index) => (
              <TimetableRow key={index} session={session} index={index} warnings={props.data.warnings} review={props.review} />
            ))}
          </tbody>
        </table>
      </div>
      {unplaced.length > 0 && (
        <div className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2 space-y-1">
          <p className="font-semibold">Chưa xếp được ({unplaced.length}): sẽ vào khay &quot;Chưa xếp được&quot; để bạn sửa thứ/tiết sau.</p>
          <ul className="list-disc pl-5">
            {unplaced.map((item, index) => (
              <li key={`${index}-${item.courseCode}`}>
                {item.courseCode || '(chưa có mã)'} {item.courseName}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" onClick={props.review.addSession} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
        Thêm buổi học
      </button>
    </div>
  );
}

export function ReviewPanel({ data, review, onConfirm, onReupload, confirmLabel = 'Xác nhận' }: ReviewPanelProps) {
  const kindLabel = KIND_LABELS[data.kind];
  const isCurriculum = data.kind === 'curriculum';
  const blockerText = getReviewBlocker(data);
  const displayWarnings = buildDisplayWarnings(data);
  const isBlocked = blockerText !== null;
  const isConfirmDisabled = review.isSaving || isBlocked;
  const introText = isCurriculum ? 'Hãy soát và sửa chỗ sai, rồi bấm Xác nhận để lưu và vẽ sơ đồ.' : 'Hãy soát và sửa chỗ sai, rồi bấm Thêm vào lịch. Chưa ghi vào tài khoản cho tới khi bạn bấm Lưu lịch.';

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-text">Dữ liệu đọc được</h2>
        <p className="text-sm text-text-muted">
          Loại: {kindLabel}. {introText}
        </p>
      </div>
      {displayWarnings.length > 0 && (
        <div className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2 space-y-1">
          <p className="font-semibold">Cần kiểm tra các chỗ sau:</p>
          <ul className="list-disc pl-5">
            {displayWarnings.map((warning, index) => (
              <li key={`${index}-${warning}`}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
      {isCurriculum && <CurriculumTable data={data} review={review} />}
      {!isCurriculum && <TimetableTable data={data} review={review} />}
      {blockerText && <p className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">{blockerText}</p>}
      {review.errorText && !isBlocked && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {review.errorText}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={isConfirmDisabled} onClick={onConfirm} className="h-10 px-4 rounded-button bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold transition disabled:opacity-50">
          {review.isSaving ? 'Đang lưu…' : confirmLabel}
        </button>
        <button type="button" onClick={onReupload} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
          Tải lại file khác
        </button>
      </div>
    </section>
  );
}
