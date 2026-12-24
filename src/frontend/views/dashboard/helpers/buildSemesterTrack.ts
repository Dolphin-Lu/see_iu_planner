import type { Semester } from '~/frontend/types/course';
import { resolveSemester, sumCredits } from '~/frontend/utils';
import { getSemesterAnchor } from './getSemesterAnchor';
import { readSemesterYear } from './readSemesterYear';
import { splitSemesterTitle } from './splitSemesterTitle';
import { sumPassedCredits } from './sumPassedCredits';

export interface SemesterTrackItem {
  anchor: string;
  year: number;
  title: string;
  credits: number;
  passedCredits: number;
  percent: number;
}

// Mỗi học kỳ là một đoạn trên đường tiến độ, dài ngắn theo số tín chỉ.
export function buildSemesterTrack(semesters: Semester[], major: string, selections: Record<string, string>, statuses: Record<string, string>): SemesterTrackItem[] {
  return semesters.map((semester, index) => {
    const courses = resolveSemester(semester, major, selections);
    const credits = sumCredits(courses);
    const passedCredits = sumPassedCredits(courses, statuses);
    const percent = credits === 0 ? 0 : Math.round((passedCredits / credits) * 100);
    const title = splitSemesterTitle(semester.semester).main;
    const year = readSemesterYear(semester.semester);
    return { anchor: getSemesterAnchor(index), year, title, credits, passedCredits, percent };
  });
}
