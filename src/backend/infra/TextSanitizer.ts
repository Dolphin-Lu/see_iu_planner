import 'server-only';

const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;
const ANGLE_BRACKETS = /[<>]/g;
const DANGEROUS_PREFIX = /^\s*(javascript:|data:text\/html)\s*/i;

// Chuoi tu AI chi la du lieu: bo ky tu dieu khien, dau < >, tien to nguy hiem, cat do dai.
export class TextSanitizer {
  clean(value: unknown, maxLength: number): string | null {
    if (typeof value !== 'string') {
      return null;
    }
    const withoutControl = value.replace(CONTROL_CHARS, ' ');
    const withoutBrackets = withoutControl.replace(ANGLE_BRACKETS, ' ');
    const withoutPrefix = this.stripDangerousPrefix(withoutBrackets);
    const trimmed = withoutPrefix.trim();
    if (trimmed.length === 0) {
      return null;
    }
    return trimmed.slice(0, maxLength);
  }

  private stripDangerousPrefix(value: string): string {
    let current = value;
    while (DANGEROUS_PREFIX.test(current)) {
      current = current.replace(DANGEROUS_PREFIX, '');
    }
    return current;
  }
}
