import 'server-only';

const CONTROL_CHARS_KEEP_BREAKS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const LINE_BREAKS = /\r\n|\r/g;
const TRAILING_SPACES = /[ \t]+$/gm;
const EXTRA_BLANK_LINES = /\n{3,}/g;

// Van ban dan vao chi la du lieu: NFC, bo ky tu dieu khien (giu xuong dong va tab), cat khoang trang thua.
export class PasteTextNormalizer {
  normalize(value: string): string {
    const composed = value.normalize('NFC');
    const unifiedBreaks = composed.replace(LINE_BREAKS, '\n');
    const withoutControl = unifiedBreaks.replace(CONTROL_CHARS_KEEP_BREAKS, ' ');
    const withoutTrailing = withoutControl.replace(TRAILING_SPACES, '');
    const fewerBlankLines = withoutTrailing.replace(EXTRA_BLANK_LINES, '\n\n');
    return fewerBlankLines.trim();
  }
}
