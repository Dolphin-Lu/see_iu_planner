import 'server-only';
import { COURSE_CODE_PATTERN } from '~/shared/constants/courseCode';

export type SundayVerdict = 'sunday' | 'not_sunday' | 'unknown';

const SUNDAY_WORD = /(^|[^\p{L}\p{N}])(CN|Chủ\s*nhật|Chu\s*nhat|Sun(day)?)($|[^\p{L}\p{N}])/iu;
// "Thứ 8", "Thu 8", "T8": khong ton tai, khong the la Chu nhat.
const WRONG_EIGHT = /(^|[^\p{L}\p{N}])(Thứ|Thu|T)\s*8($|[^\p{L}\p{N}])/iu;
const CODE_TOKEN = /[A-Za-z]{2,5}\d{3,5}[A-Za-z]{0,3}/g;
const FOLLOWING_LINES = 3;

// Doi chieu tat dinh voi NGUYEN VAN BAN DAN: Gemini tra dayOfWeek 8 nhung chu goc co the la "Thu 8".
export class SourceDayChecker {
  private readonly lines: string[];

  constructor(sourceText: string) {
    this.lines = sourceText.split('\n');
  }

  // Sua tai cho cac buoi dayOfWeek=8 ma van ban goc khong ghi Chu nhat.
  correct(raw: unknown): void {
    const sessions = this.readSessions(raw);
    for (const session of sessions) {
      this.correctSession(session);
    }
  }

  judge(courseCode: string): SundayVerdict {
    const windowText = this.findWindow(courseCode);
    if (windowText === null) {
      return 'unknown';
    }
    if (SUNDAY_WORD.test(windowText)) {
      return 'sunday';
    }
    if (WRONG_EIGHT.test(windowText)) {
      return 'not_sunday';
    }
    return 'unknown';
  }

  private correctSession(session: Record<string, unknown>): void {
    const day = session.dayOfWeek;
    const isEight = day === 8 || day === '8';
    if (!isEight) {
      return;
    }
    const code = typeof session.courseCode === 'string' ? session.courseCode.trim().toUpperCase() : '';
    if (!COURSE_CODE_PATTERN.test(code)) {
      return;
    }
    if (this.judge(code) !== 'not_sunday') {
      return;
    }
    session.dayOfWeek = null;
    session.dayText = 'Thứ 8';
  }

  private readSessions(raw: unknown): Record<string, unknown>[] {
    if (!raw || typeof raw !== 'object') {
      return [];
    }
    const timetable = (raw as Record<string, unknown>).timetable;
    if (!timetable || typeof timetable !== 'object') {
      return [];
    }
    const sessions = (timetable as Record<string, unknown>).sessions;
    if (!Array.isArray(sessions)) {
      return [];
    }
    const objects = sessions.filter((item) => item && typeof item === 'object' && !Array.isArray(item));
    return objects as Record<string, unknown>[];
  }

  // Tu dong chua ma mon den truoc dong chua ma mon KHAC (toi da vai dong lich phia sau).
  private findWindow(courseCode: string): string | null {
    const upperCode = courseCode.toUpperCase();
    const found: string[] = [];
    for (let index = 0; index < this.lines.length; index += 1) {
      if (!this.lines[index].toUpperCase().includes(upperCode)) {
        continue;
      }
      found.push(this.collectWindow(index, upperCode));
    }
    if (found.length === 0) {
      return null;
    }
    return found.join('\n');
  }

  private collectWindow(startIndex: number, upperCode: string): string {
    const collected: string[] = [this.lines[startIndex]];
    for (let offset = 1; offset <= FOLLOWING_LINES; offset += 1) {
      const line = this.lines[startIndex + offset];
      if (line === undefined) {
        break;
      }
      if (this.hasOtherCode(line, upperCode)) {
        break;
      }
      collected.push(line);
    }
    return collected.join('\n');
  }

  private hasOtherCode(line: string, upperCode: string): boolean {
    const tokens = line.toUpperCase().match(CODE_TOKEN) || [];
    return tokens.some((token) => token !== upperCode && COURSE_CODE_PATTERN.test(token));
  }
}
