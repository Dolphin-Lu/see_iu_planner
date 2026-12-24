import { useEffect, useMemo, useState } from 'react';
import { KEY_DASHBOARD_YEAR } from '~/frontend/constants/storageKeys';
import { readLocal, writeLocal } from '~/frontend/lib/browserStorage';
import { buildYearTabs, parseSavedYear, pickCurrentYear } from '~/frontend/views/dashboard/helpers';
import type { SemesterTrackItem } from '~/frontend/views/dashboard/helpers';

export type YearChoice = number | 'all';

export function useYearTabs(track: SemesterTrackItem[]) {
  // null: chưa chọn, tự mở năm đang học.
  const [picked, setPicked] = useState<YearChoice | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const tabs = useMemo(() => buildYearTabs(track), [track]);
  const savedYear = parseSavedYear(saved, tabs);
  const activeYear = picked ?? savedYear ?? pickCurrentYear(tabs);

  // localStorage chỉ đọc được sau khi trang đã hiện.
  useEffect(() => {
    setSaved(readLocal(KEY_DASHBOARD_YEAR));
  }, []);

  const chooseYear = (year: YearChoice) => {
    setPicked(year);
    setSaved(String(year));
    writeLocal(KEY_DASHBOARD_YEAR, String(year));
  };

  // Bấm một đoạn trên đường tiến độ: mở đúng năm rồi mới cuộn tới học kỳ đó.
  useEffect(() => {
    if (pendingAnchor === null) return;
    const target = document.getElementById(pendingAnchor);
    target?.scrollIntoView({ block: 'start' });
    setPendingAnchor(null);
  }, [pendingAnchor]);

  const openSemester = (item: SemesterTrackItem) => {
    chooseYear(item.year);
    setPendingAnchor(item.anchor);
  };

  // Giữ nguyên năm đang xem khi tick môn, để danh sách không tự nhảy sang năm sau.
  const pinYear = () => setPicked(activeYear);

  return { tabs, activeYear, setYear: chooseYear, openSemester, pinYear };
}
