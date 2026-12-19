interface ProgressBarProps {
  id: string;
  percent: number;
}

export function ProgressBar({ id, percent }: ProgressBarProps) {
  const widthStyle = { width: `${percent}%` };
  return (
    <div className="mt-2.5 w-full bg-surface-muted rounded-full h-2 overflow-hidden">
      <div id={id} className="bg-accent h-2 rounded-full transition-all duration-(--duration-base)" style={widthStyle}></div>
    </div>
  );
}
