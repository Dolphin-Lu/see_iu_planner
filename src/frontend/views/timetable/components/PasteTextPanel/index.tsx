'use client';

import type { ChangeEvent } from 'react';
import { PRIVACY_NOTICE, READING_HINT } from '~/frontend/constants';
import { PASTE_EXAMPLE_LINES, PASTE_MAX_CHARS, PASTE_PLACEHOLDER } from '~/frontend/views/timetable/constants';

interface PasteTextPanelProps {
  text: string;
  onTextChange: (text: string) => void;
  isReading: boolean;
  isDisabled: boolean;
  elapsedSeconds: number;
  errorText: string | null;
  isUnknown: boolean;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}

export function PasteTextPanel(props: PasteTextPanelProps) {
  const text = props.text;
  const isOverLimit = text.length > PASTE_MAX_CHARS;
  const counterTone = isOverLimit ? 'text-danger' : 'text-text-muted';

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    props.onTextChange(event.target.value);
  };

  const handleSubmit = () => props.onSubmit(text);

  if (props.isReading) {
    return (
      <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card" aria-live="polite">
        <p className="font-semibold text-text">Đang đọc nội dung… {props.elapsedSeconds} giây</p>
        <p className="text-sm text-text-muted">{READING_HINT} Đừng đóng trang này.</p>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-label="Đang đọc nội dung">
          <div className="diagram-progress-bar h-2 w-1/3 rounded-full bg-accent"></div>
        </div>
        <button type="button" onClick={props.onCancel} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
          Hủy
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <label htmlFor="paste-registration-text" className="block text-sm font-semibold text-text">
        Dán thông tin học phần đã đăng ký
      </label>
      <textarea
        id="paste-registration-text"
        value={text}
        onChange={handleChange}
        placeholder={PASTE_PLACEHOLDER}
        rows={12}
        className="block w-full min-h-64 max-h-[70vh] resize-y overflow-y-auto rounded-card border border-border-strong bg-surface p-3 text-sm text-text font-mono"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs ${counterTone}`}>
          {text.length} / {PASTE_MAX_CHARS} ký tự
        </p>
        <button type="button" disabled={props.isDisabled} onClick={handleSubmit} className="h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50">
          Đọc thông tin
        </button>
      </div>
      <div className="rounded-cell border border-border bg-surface-muted px-3 py-2 text-xs text-text-muted space-y-1 min-w-0">
        <p className="font-semibold">Ví dụ định dạng</p>
        {PASTE_EXAMPLE_LINES.map((line) => (
          <p key={line} className="font-mono break-words">
            {line}
          </p>
        ))}
      </div>
      <p className="text-xs text-text-muted">{PRIVACY_NOTICE}</p>
      {props.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {props.errorText}
        </p>
      )}
      {props.isUnknown && (
        <p role="alert" className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">
          Không nhận ra thông tin đăng ký học phần. Hãy dán đủ các dòng môn học và buổi học.
        </p>
      )}
    </section>
  );
}
