'use client';

import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Icon } from '~/frontend/components/Icon';
import { FILE_ACCEPT, PRIVACY_NOTICE, READING_HINT } from '~/frontend/constants';

interface UploadPanelProps {
  isReading: boolean;
  isDisabled: boolean;
  elapsedSeconds: number;
  errorText: string | null;
  isUnknown: boolean;
  hintText: string;
  unknownText: string;
  onPickFile: (file: File) => void;
  onCancel: () => void;
}

const DROP_BASE_CLASS = 'rounded-card border-2 border-dashed p-6 text-center transition-colors';

export function UploadPanel(props: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setDragging] = useState(false);
  const dropTone = isDragging ? 'border-accent bg-accent-soft' : 'border-border-strong bg-surface';

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (props.isDisabled) return;
    props.onPickFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    if (props.isDisabled) return;
    props.onPickFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const openPicker = () => inputRef.current?.click();
  const stopDragging = () => setDragging(false);

  if (props.isReading) {
    return (
      <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card" aria-live="polite">
        <p className="font-semibold text-text">Đang đọc tài liệu… {props.elapsedSeconds} giây</p>
        <p className="text-sm text-text-muted">{READING_HINT} Đừng đóng trang này.</p>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-label="Đang đọc tài liệu">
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
      <div className={`${DROP_BASE_CLASS} ${dropTone}`} onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={stopDragging}>
        <span className="mx-auto mb-3 w-12 h-12 rounded-full bg-primary-soft text-primary flex items-center justify-center">
          <Icon name="upload" className="w-6 h-6" />
        </span>
        <p className="font-semibold text-text">Kéo thả file vào đây hoặc chọn từ máy</p>
        <p className="text-sm text-text-muted mt-1">{props.hintText}</p>
        <button type="button" disabled={props.isDisabled} onClick={openPicker} className="mt-4 h-10 px-5 rounded-full bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50">
          Chọn file
        </button>
        <input ref={inputRef} type="file" accept={FILE_ACCEPT} className="hidden" onChange={handleChange} />
      </div>
      <p className="text-xs text-text-muted">{PRIVACY_NOTICE}</p>
      {props.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {props.errorText}
        </p>
      )}
      {props.isUnknown && (
        <p role="alert" className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">
          {props.unknownText}
        </p>
      )}
    </section>
  );
}
