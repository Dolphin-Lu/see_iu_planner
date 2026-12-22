import type { LibraryFaculty, LibraryProgramInfo, LibrarySelection } from '~/frontend/types/diagram';

interface KnownHandbookPanelProps {
  faculty: LibraryFaculty;
  onChoose: (selection: LibrarySelection) => void;
  onReadOwnFile: () => void;
  onCancel: () => void;
}

const BUTTON_CLASS = 'min-h-10 px-4 py-2 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition';
const PRIMARY_BUTTON_CLASS = 'min-h-10 px-4 py-2 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold text-left transition';

function describeProgram(program: LibraryProgramInfo): string {
  if (!program.track) {
    return program.name;
  }
  return `${program.name} – ${program.track}`;
}

export function KnownHandbookPanel({ faculty, onChoose, onReadOwnFile, onCancel }: KnownHandbookPanelProps) {
  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6 space-y-4 shadow-card" aria-live="polite">
      <div className="space-y-1">
        <p className="font-semibold text-text">Đã nhận ra handbook {faculty.name}. Bạn học ngành nào?</p>
        <p className="text-sm text-text-muted">Bấm tên ngành là có sơ đồ kèm tiên quyết và song hành, không cần chọn trang. Dữ liệu lấy từ {faculty.source}.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {faculty.programs.map((program) => (
          <button key={program.id} type="button" onClick={() => onChoose({ facultyId: faculty.id, major: program.major, track: program.track })} className={PRIMARY_BUTTON_CLASS}>
            {describeProgram(program)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onReadOwnFile} className={BUTTON_CLASS}>
          Không có ngành hoặc khóa của tôi, đọc từ file
        </button>
        <button type="button" onClick={onCancel} className={BUTTON_CLASS}>
          Hủy
        </button>
      </div>
    </section>
  );
}
