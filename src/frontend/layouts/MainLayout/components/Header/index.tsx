'use client';

export interface HeaderProps {
  authLabel: string;
  onCloudSave: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
}

interface HeaderViewProps extends HeaderProps {
  isHidden: boolean;
}

export function Header(props: HeaderViewProps) {
  const hiddenClass = props.isHidden ? 'hidden ' : '';
  const headerClassName = `${hiddenClass}bg-primary text-on-primary shadow-pop sticky top-0 z-30`;

  return (
    <header className={headerClassName}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-cell bg-on-primary/10 border border-on-primary/20 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-on-primary-muted" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
                <span className="truncate">
                  <span className="sm:hidden">SEE-IU Planner</span>
                  <span className="hidden sm:inline">SEE-IU Curriculum Planner</span>
                </span>
                <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-on-primary/10 border border-on-primary/20 text-on-primary-muted shrink-0">Handbook 2024</span>
              </h1>
              <p className="hidden md:block text-xs text-on-primary-muted">Khoa Kỹ thuật Điện - Điện tử | ĐH Quốc tế – ĐHQG TP.HCM</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <button
              id="cloudSaveBtn"
              onClick={props.onCloudSave}
              className="py-2 px-2.5 sm:px-3 text-xs font-semibold rounded-button bg-accent hover:bg-accent-hover text-on-accent transition flex items-center gap-1.5 shadow-sm"
              title="Lưu Cloud"
              aria-label="Lưu Cloud"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="hidden sm:inline">Lưu Cloud</span>
            </button>
            <button
              id="authOpenBtn"
              onClick={props.onOpenAuth}
              className="py-2 px-3 text-xs font-semibold rounded-button bg-transparent hover:bg-on-primary/10 border border-on-primary/30 text-on-primary transition truncate max-w-32 sm:max-w-none"
            >
              {props.authLabel}
            </button>
            <button
              id="adminOpenBtn"
              onClick={props.onOpenAdmin}
              className="py-2 px-2 text-xs font-semibold rounded-button bg-transparent hover:bg-on-primary/10 border border-on-primary/20 text-on-primary-muted hover:text-on-primary transition"
              title="Quản trị (Admin)"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
