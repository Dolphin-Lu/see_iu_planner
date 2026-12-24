import type { SemesterTrackItem } from './buildSemesterTrack';

export interface YearTab {
  year: number;
  credits: number;
  passedCredits: number;
}

// Gộp các học kỳ theo năm để làm tab.
export function buildYearTabs(track: SemesterTrackItem[]): YearTab[] {
  const tabs: YearTab[] = [];
  track.forEach((item) => {
    const existing = tabs.find((tab) => tab.year === item.year);
    if (existing) {
      existing.credits += item.credits;
      existing.passedCredits += item.passedCredits;
      return;
    }
    tabs.push({ year: item.year, credits: item.credits, passedCredits: item.passedCredits });
  });
  return tabs;
}
