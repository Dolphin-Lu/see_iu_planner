// Gom cac dong canh bao trung noi dung thanh mot dong kem so lan, giu thu tu xuat hien dau tien.
export class WarningGrouper {
  group(warnings: string[]): string[] {
    const counts = new Map<string, number>();
    for (const warning of warnings) {
      const current = counts.get(warning) ?? 0;
      counts.set(warning, current + 1);
    }
    const grouped: string[] = [];
    counts.forEach((count, warning) => {
      if (count === 1) {
        grouped.push(warning);
        return;
      }
      grouped.push(`${warning} (${count} lần)`);
    });
    return grouped;
  }
}
