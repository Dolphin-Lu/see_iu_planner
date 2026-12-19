import type { ProgressData } from '~/types/api';
import type { ProgressState, StatusByCode, StatusByMajor } from '~/types/progress';
import { BrowserStorage } from '~/lib/BrowserStorage';

const KEY_STUDENT_ID = 'see_iu_student_id';
const KEY_MAJOR = 'see_iu_major';
const KEY_COHORT = 'see_iu_cohort';
const KEY_ENGLISH = 'see_iu_english';
const KEY_STATUS_MAP = 'see_iu_status_map';
const KEY_ELECTIVES = 'see_iu_electives';
const KEY_PASSWORD = 'see_iu_pw';

type Listener = () => void;

export class ProgressStore {
  private state: ProgressState = ProgressStore.createEmptyState();
  private readonly serverState: ProgressState = ProgressStore.createEmptyState();
  private readonly listeners = new Set<Listener>();

  constructor(private readonly storage: BrowserStorage) {}

  static createEmptyMaps(): StatusByMajor {
    return { CEA: {}, ET: {} };
  }

  static createEmptyState(): ProgressState {
    return {
      studentId: '',
      password: '',
      major: 'CEA',
      cohort: 'K24',
      english: 'AE1',
      statusMap: ProgressStore.createEmptyMaps(),
      electives: ProgressStore.createEmptyMaps(),
    };
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): ProgressState => {
    return this.state;
  };

  getServerSnapshot = (): ProgressState => {
    return this.serverState;
  };

  isAuthenticated(): boolean {
    return Boolean(this.state.studentId && this.state.password);
  }

  load(): void {
    const next: ProgressState = {
      studentId: this.storage.getLocal(KEY_STUDENT_ID) || '',
      password: this.storage.getSession(KEY_PASSWORD) || '',
      major: this.storage.getLocal(KEY_MAJOR) || 'CEA',
      cohort: this.storage.getLocal(KEY_COHORT) || 'K24',
      english: this.storage.getLocal(KEY_ENGLISH) || 'AE1',
      statusMap: this.readMaps(KEY_STATUS_MAP),
      electives: this.readMaps(KEY_ELECTIVES),
    };
    this.replaceState(next);
  }

  persist(): void {
    this.storage.setLocal(KEY_STUDENT_ID, this.state.studentId);
    this.storage.setLocal(KEY_MAJOR, this.state.major);
    this.storage.setLocal(KEY_COHORT, this.state.cohort);
    this.storage.setLocal(KEY_ENGLISH, this.state.english);
    this.storage.setLocal(KEY_STATUS_MAP, JSON.stringify(this.state.statusMap));
    this.storage.setLocal(KEY_ELECTIVES, JSON.stringify(this.state.electives));
  }

  getPayload(): ProgressData {
    return {
      studentId: this.state.studentId,
      major: this.state.major,
      cohort: this.state.cohort,
      english: this.state.english,
      statusMap: this.state.statusMap,
      electives: this.state.electives,
      updatedAt: new Date().toISOString(),
    };
  }

  setStudentId(studentId: string): void {
    this.replaceState({ ...this.state, studentId });
    this.persist();
  }

  setMajor(major: string): void {
    this.replaceState({ ...this.state, major });
    this.persist();
  }

  setCohort(cohort: string): void {
    this.replaceState({ ...this.state, cohort });
    this.persist();
  }

  setEnglish(english: string): void {
    this.replaceState({ ...this.state, english });
    this.persist();
  }

  setCourseStatus(code: string, status: string): void {
    const major = this.state.major;
    const currentMap = this.state.statusMap[major] || {};
    const nextMap = { ...currentMap };
    if (status === 'none') {
      delete nextMap[code];
    } else {
      nextMap[code] = status;
    }
    const statusMap = { ...this.state.statusMap, [major]: nextMap };
    this.replaceState({ ...this.state, statusMap });
    this.persist();
  }

  setElective(slotCode: string, selectedCode: string): void {
    const major = this.state.major;
    const currentMap = this.state.electives[major] || {};
    const nextMap = { ...currentMap };
    if (!selectedCode) {
      delete nextMap[slotCode];
    } else {
      nextMap[slotCode] = selectedCode;
    }
    const electives = { ...this.state.electives, [major]: nextMap };
    this.replaceState({ ...this.state, electives });
    this.persist();
  }

  markPassed(codes: string[]): void {
    const major = this.state.major;
    const currentMap = this.state.statusMap[major] || {};
    const nextMap: StatusByCode = { ...currentMap };
    codes.forEach((code) => {
      nextMap[code] = 'passed';
    });
    const statusMap = { ...this.state.statusMap, [major]: nextMap };
    this.replaceState({ ...this.state, statusMap });
    this.persist();
  }

  resetCurrentMajor(): void {
    const major = this.state.major;
    const statusMap = { ...this.state.statusMap, [major]: {} };
    const electives = { ...this.state.electives, [major]: {} };
    this.replaceState({ ...this.state, statusMap, electives });
    this.persist();
  }

  signIn(studentId: string, password: string, cloudData: ProgressData | null | undefined, fallbackMajor: string): void {
    this.storage.setSession(KEY_PASSWORD, password);
    const base: ProgressState = { ...this.state, studentId, password };
    if (this.isOwnData(cloudData, studentId)) {
      this.replaceState(this.withCloudData(base, cloudData as ProgressData, fallbackMajor));
    } else {
      this.replaceState(this.withBlankData(base, fallbackMajor));
    }
    this.persist();
  }

  signOut(): void {
    const emptyMaps = ProgressStore.createEmptyMaps();
    const emptyElectives = ProgressStore.createEmptyMaps();
    this.replaceState({ ...this.state, studentId: '', password: '', statusMap: emptyMaps, electives: emptyElectives });
    this.storage.removeSession(KEY_PASSWORD);
    this.storage.removeLocal(KEY_STUDENT_ID);
    this.storage.removeLocal(KEY_STATUS_MAP);
    this.storage.removeLocal(KEY_ELECTIVES);
  }

  clearGuestData(): void {
    const emptyMaps = ProgressStore.createEmptyMaps();
    const emptyElectives = ProgressStore.createEmptyMaps();
    this.replaceState({ ...this.state, studentId: '', statusMap: emptyMaps, electives: emptyElectives });
    this.storage.removeLocal(KEY_STUDENT_ID);
    this.storage.removeLocal(KEY_STATUS_MAP);
    this.storage.removeLocal(KEY_ELECTIVES);
  }

  private isOwnData(cloudData: ProgressData | null | undefined, studentId: string): boolean {
    if (!cloudData) return false;
    if (!cloudData.studentId) return true;
    const cloudId = cloudData.studentId.toUpperCase();
    return cloudId === studentId;
  }

  private withCloudData(base: ProgressState, data: ProgressData, fallbackMajor: string): ProgressState {
    const savedStatus = data.statusMap;
    const savedElectives = data.electives;
    return {
      ...base,
      major: data.major || fallbackMajor,
      cohort: data.cohort || base.cohort,
      english: data.english || 'AE1',
      statusMap: this.pickMaps(savedStatus),
      electives: this.pickMaps(savedElectives),
    };
  }

  private withBlankData(base: ProgressState, fallbackMajor: string): ProgressState {
    return {
      ...base,
      major: fallbackMajor,
      english: 'AE1',
      statusMap: ProgressStore.createEmptyMaps(),
      electives: ProgressStore.createEmptyMaps(),
    };
  }

  private pickMaps(saved: Record<string, StatusByCode> | undefined): StatusByMajor {
    const cea = (saved && saved.CEA) || {};
    const et = (saved && saved.ET) || {};
    return { CEA: cea, ET: et };
  }

  private readMaps(key: string): StatusByMajor {
    try {
      const raw = this.storage.getLocal(key) || '{}';
      const saved = JSON.parse(raw) as Record<string, StatusByCode>;
      return this.pickMaps(saved);
    } catch {
      return ProgressStore.createEmptyMaps();
    }
  }

  private replaceState(next: ProgressState): void {
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }
}
