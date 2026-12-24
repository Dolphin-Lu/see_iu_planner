import { create } from 'zustand';
import type { ProgressData } from '~/shared/types/api';
import type { ProgressSnapshot, StatusByCode } from '~/frontend/types/progress';
import {
  applyBlankData,
  applyCloudData,
  createEmptySnapshot,
  createEmptyStatusMaps,
  isOwnCloudData,
  persistProgress,
  readProgressFromStorage,
  removeProgressFromStorage,
} from '~/frontend/utils';

interface ProgressActions {
  load: () => void;
  setStudentId: (studentId: string) => void;
  setMajor: (major: string) => void;
  setCohort: (cohort: string) => void;
  setEnglish: (english: string) => void;
  setCourseStatus: (code: string, status: string) => void;
  setElective: (slotCode: string, selectedCode: string) => void;
  setMajorElective: (major: string, slotCode: string, selectedCode: string) => void;
  markPassed: (codes: string[]) => void;
  resetCurrentMajor: () => void;
  signIn: (studentId: string, cloudData: ProgressData | null | undefined, fallbackMajor: string) => void;
  signOut: () => void;
  clearGuestData: () => void;
}

export type ProgressStore = ProgressSnapshot & ProgressActions;

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...createEmptySnapshot(),

  load: () => {
    const loaded = readProgressFromStorage();
    set(loaded);
  },

  setStudentId: (studentId) => {
    set({ studentId });
    persistProgress(get());
  },

  setMajor: (major) => {
    set({ major });
    persistProgress(get());
  },

  setCohort: (cohort) => {
    set({ cohort });
    persistProgress(get());
  },

  setEnglish: (english) => {
    set({ english });
    persistProgress(get());
  },

  setCourseStatus: (code, status) => {
    const state = get();
    const major = state.major;
    const currentMap = state.statusMap[major] || {};
    const nextMap = { ...currentMap };
    if (status === 'none') {
      delete nextMap[code];
    } else {
      nextMap[code] = status;
    }
    const statusMap = { ...state.statusMap, [major]: nextMap };
    set({ statusMap });
    persistProgress(get());
  },

  setElective: (slotCode, selectedCode) => {
    const major = get().major;
    get().setMajorElective(major, slotCode, selectedCode);
  },

  // Trang sơ đồ có thể đang xem ngành khác với ngành ở dashboard nên phải nói rõ ngành.
  setMajorElective: (major, slotCode, selectedCode) => {
    const state = get();
    const currentMap = state.electives[major] || {};
    const nextMap = { ...currentMap };
    if (!selectedCode) {
      delete nextMap[slotCode];
    } else {
      nextMap[slotCode] = selectedCode;
    }
    const electives = { ...state.electives, [major]: nextMap };
    set({ electives });
    persistProgress(get());
  },

  markPassed: (codes) => {
    const state = get();
    const major = state.major;
    const currentMap = state.statusMap[major] || {};
    const nextMap: StatusByCode = { ...currentMap };
    codes.forEach((code) => {
      nextMap[code] = 'passed';
    });
    const statusMap = { ...state.statusMap, [major]: nextMap };
    set({ statusMap });
    persistProgress(get());
  },

  resetCurrentMajor: () => {
    const state = get();
    const major = state.major;
    const statusMap = { ...state.statusMap, [major]: {} };
    const electives = { ...state.electives, [major]: {} };
    set({ statusMap, electives });
    persistProgress(get());
  },

  signIn: (studentId, cloudData, fallbackMajor) => {
    const base: ProgressSnapshot = { ...get(), studentId };
    const isOwn = isOwnCloudData(cloudData, studentId);
    if (isOwn) {
      set(applyCloudData(base, cloudData as ProgressData, fallbackMajor));
    } else {
      set(applyBlankData(base, fallbackMajor));
    }
    persistProgress(get());
  },

  signOut: () => {
    const statusMap = createEmptyStatusMaps();
    const electives = createEmptyStatusMaps();
    set({ studentId: '', statusMap, electives });
    removeProgressFromStorage();
  },

  clearGuestData: () => {
    const statusMap = createEmptyStatusMaps();
    const electives = createEmptyStatusMaps();
    set({ studentId: '', statusMap, electives });
    removeProgressFromStorage();
  },
}));
