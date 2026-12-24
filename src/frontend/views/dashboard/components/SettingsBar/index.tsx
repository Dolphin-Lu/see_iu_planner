'use client';

import type { ChangeEvent } from 'react';

export interface SettingsBarProps {
  studentIdValue: string;
  major: string;
  cohort: string;
  english: string;
  detectBannerText: string | null;
  onStudentIdInput: (rawValue: string) => void;
  onMajorChange: (value: string) => void;
  onCohortChange: (value: string) => void;
  onEnglishChange: (value: string) => void;
}

const SELECT_CLASS =
  'w-full h-10 px-3 text-sm rounded-full bg-primary-hover border border-on-primary/20 text-on-primary hover:border-on-primary/50 focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer transition';

export function SettingsBar(props: SettingsBarProps) {
  const hasBanner = props.detectBannerText !== null;
  const bannerHiddenClass = hasBanner ? '' : 'hidden ';
  const bannerClassName = `${bannerHiddenClass}mt-3 text-xs bg-success-soft border border-success-border text-success rounded-button px-3 py-1.5 flex items-center gap-2`;

  const handleStudentId = (event: ChangeEvent<HTMLInputElement>) => {
    props.onStudentIdInput(event.target.value);
  };

  const handleMajor = (event: ChangeEvent<HTMLSelectElement>) => {
    props.onMajorChange(event.target.value);
  };

  const handleCohort = (event: ChangeEvent<HTMLSelectElement>) => {
    props.onCohortChange(event.target.value);
  };

  const handleEnglish = (event: ChangeEvent<HTMLSelectElement>) => {
    props.onEnglishChange(event.target.value);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 md:flex md:flex-wrap md:items-center">
        <div className="relative col-span-2 md:flex-none">
          <label htmlFor="studentIdInput" className="sr-only">
            Mã sinh viên
          </label>
          <input
            id="studentIdInput"
            type="text"
            placeholder="Nhập MSSV (vd: EEACIU24001)"
            value={props.studentIdValue}
            onChange={handleStudentId}
            className="w-full md:w-56 h-10 pl-10 pr-3 text-sm rounded-full bg-primary-hover border border-on-primary/20 text-on-primary placeholder:text-on-primary-muted placeholder:normal-case hover:border-on-primary/50 focus:outline-none focus:ring-2 focus:ring-accent uppercase transition"
          />
          <svg className="w-4 h-4 text-on-primary-muted absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
          </svg>
        </div>

        <div className="col-span-2 md:flex-none">
          <select id="majorSelect" aria-label="Ngành" value={props.major} onChange={handleMajor} className={SELECT_CLASS}>
            <option value="CEA">CEA – Tự động hóa</option>
            <option value="ET">ET – Điện tử - Viễn thông</option>
          </select>
        </div>

        <div className="md:flex-none">
          <select id="cohortSelect" aria-label="Khóa" value={props.cohort} onChange={handleCohort} className={SELECT_CLASS}>
            <option value="K25">Khóa K25</option>
            <option value="K24">Khóa K24 (2024)</option>
            <option value="K23">Khóa K23</option>
            <option value="K22">Khóa K22</option>
            <option value="K21">Khóa K21</option>
          </select>
        </div>

        <div className="md:flex-none">
          <select id="englishSelect" aria-label="Trình độ tiếng Anh" value={props.english} onChange={handleEnglish} className={SELECT_CLASS}>
            <option value="AE1">English: AE1 (IELTS ≥ 5.5)</option>
            <option value="IE2">English: IE2 (IELTS 5.0)</option>
            <option value="IE1">English: IE1 (IELTS 4.5)</option>
            <option value="IE0">English: IE0 (IELTS ≤ 4.0)</option>
          </select>
        </div>
      </div>

      <div id="detectBanner" className={bannerClassName}>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <span id="detectBannerText">{props.detectBannerText}</span>
      </div>
    </div>
  );
}
