interface QuotaNoticeProps {
  lineText: string;
  isExhausted: boolean;
  exhaustedText: string;
}

export function QuotaNotice({ lineText, isExhausted, exhaustedText }: QuotaNoticeProps) {
  if (!lineText) return null;
  const tone = isExhausted ? 'text-danger' : 'text-text-muted';
  return (
    <div className="space-y-1" aria-live="polite">
      <p className={`text-sm font-semibold ${tone}`}>{lineText}</p>
      {isExhausted && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {exhaustedText}
        </p>
      )}
    </div>
  );
}
