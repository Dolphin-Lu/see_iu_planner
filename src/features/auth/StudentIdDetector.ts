const MAJOR_LABELS: Record<string, string> = {
  CEA: 'Control Engineering & Automation (CEA)',
  ET: 'Electronics & Telecommunications (ET)',
};

export class StudentIdDetector {
  normalize(rawId: string | null | undefined): string {
    const text = rawId || '';
    const trimmed = text.trim();
    return trimmed.toUpperCase();
  }

  detectMajor(rawId: string | null | undefined): string | null {
    const id = this.normalize(rawId);
    if (id.startsWith('EEAC')) return 'CEA';
    if (id.startsWith('AC')) return 'CEA';
    if (id.startsWith('EEET')) return 'ET';
    if (id.startsWith('ET')) return 'ET';
    if (id.startsWith('EE')) return 'ET';
    return null;
  }

  describe(major: string, rawId: string): string {
    const id = this.normalize(rawId);
    const label = MAJOR_LABELS[major];
    return `Đã tự động nhận diện ngành ${label} từ MSSV ${id}.`;
  }
}
