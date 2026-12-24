export interface OptionLabel {
  main: string;
  sub: string;
}

// "Khoa Điện (School of Electrical Engineering)" → tên chính và phần trong ngoặc.
export function splitOptionLabel(label: string): OptionLabel {
  const matched = label.match(/^(.*?)\s*\(([^()]*)\)$/);
  if (!matched) {
    return { main: label, sub: '' };
  }
  return { main: matched[1], sub: matched[2] };
}
