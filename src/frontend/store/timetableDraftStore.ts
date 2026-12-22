import { create } from 'zustand';
import { KEY_TIMETABLE_DRAFT } from '~/frontend/constants';
import { readLocal, removeLocal, writeLocal } from '~/frontend/lib/browserStorage';
import type { StoredTimetableDraft } from '~/frontend/types/timetable';
import type { TimetableSession, UnplacedSession } from '~/shared/types/extraction';

interface TimetableDraftStore {
  studentId: string | null;
  term: string | null;
  sessions: TimetableSession[];
  unplaced: UnplacedSession[];
  isDirty: boolean;
  isHydrated: boolean;
  // Doc ban nhap cua MSSV nay tu localStorage; tra true neu khoi phuc duoc ban nhap chua luu.
  hydrate: (studentId: string) => boolean;
  // Dat ban lam viec bang ban da luu tren server (khong coi la thay doi chua luu).
  setBase: (term: string | null, sessions: TimetableSession[]) => void;
  replaceDraft: (term: string | null, sessions: TimetableSession[], unplaced: UnplacedSession[]) => void;
  removeSession: (index: number) => void;
  updateUnplaced: (index: number, patch: Partial<UnplacedSession>) => void;
  removeUnplaced: (index: number) => void;
  markSaved: (term: string | null, sessions: TimetableSession[]) => void;
  discardUnplaced: () => void;
}

function parseStored(text: string | null): StoredTimetableDraft | null {
  if (!text) {
    return null;
  }
  try {
    const value = JSON.parse(text) as StoredTimetableDraft;
    if (typeof value.studentId !== 'string') {
      return null;
    }
    if (!Array.isArray(value.sessions) || !Array.isArray(value.unplaced)) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

function persistDraft(state: TimetableDraftStore): void {
  if (!state.studentId) {
    return;
  }
  const hasContent = state.isDirty || state.unplaced.length > 0;
  if (!hasContent) {
    removeLocal(KEY_TIMETABLE_DRAFT);
    return;
  }
  const stored: StoredTimetableDraft = {
    studentId: state.studentId,
    term: state.term,
    sessions: state.sessions,
    unplaced: state.unplaced,
    isDirty: state.isDirty,
  };
  writeLocal(KEY_TIMETABLE_DRAFT, JSON.stringify(stored));
}

export const useTimetableDraftStore = create<TimetableDraftStore>((set, get) => ({
  studentId: null,
  term: null,
  sessions: [],
  unplaced: [],
  isDirty: false,
  isHydrated: false,

  hydrate: (studentId) => {
    const stored = parseStored(readLocal(KEY_TIMETABLE_DRAFT));
    const isOwn = stored !== null && stored.studentId === studentId;
    if (stored && isOwn) {
      set({ studentId, term: stored.term, sessions: stored.sessions, unplaced: stored.unplaced, isDirty: stored.isDirty, isHydrated: true });
      return stored.isDirty;
    }
    set({ studentId, term: null, sessions: [], unplaced: [], isDirty: false, isHydrated: true });
    return false;
  },

  setBase: (term, sessions) => {
    set({ term, sessions, isDirty: false });
    persistDraft(get());
  },

  replaceDraft: (term, sessions, unplaced) => {
    set({ term, sessions, unplaced, isDirty: true });
    persistDraft(get());
  },

  removeSession: (index) => {
    const remaining = get().sessions.filter((_session, position) => position !== index);
    set({ sessions: remaining, isDirty: true });
    persistDraft(get());
  },

  updateUnplaced: (index, patch) => {
    const next = get().unplaced.map((item, position) => {
      if (position !== index) {
        return item;
      }
      return { ...item, ...patch };
    });
    set({ unplaced: next });
    persistDraft(get());
  },

  removeUnplaced: (index) => {
    const remaining = get().unplaced.filter((_item, position) => position !== index);
    set({ unplaced: remaining });
    persistDraft(get());
  },

  markSaved: (term, sessions) => {
    set({ term, sessions, isDirty: false });
    persistDraft(get());
  },

  discardUnplaced: () => {
    set({ unplaced: [], isDirty: false });
    persistDraft(get());
  },
}));
