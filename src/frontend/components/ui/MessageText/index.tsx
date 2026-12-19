import type { FormMessage } from '~/frontend/types/ui';

interface MessageTextProps {
  id: string;
  message: FormMessage | null;
}

const TONE_CLASSES: Record<string, string> = {
  error: 'text-xs font-medium text-danger',
  success: 'text-xs font-medium text-success',
};

export function MessageText({ id, message }: MessageTextProps) {
  const text = message ? message.text : '';
  const className = message ? TONE_CLASSES[message.tone] : 'hidden text-xs font-medium';
  return (
    <p id={id} className={className}>
      {text}
    </p>
  );
}
