export interface SemesterTitle {
  main: string;
  sub: string;
}

// "Năm 1 – Học kỳ 1 (Freshman - Sem 1)" → phần tiếng Việt và phần trong ngoặc.
export function splitSemesterTitle(title: string): SemesterTitle {
  const matched = title.match(/^(.*?)\s*\((.*)\)\s*$/);
  if (!matched) {
    return { main: title, sub: '' };
  }
  return { main: matched[1], sub: matched[2] };
}
