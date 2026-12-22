import type { LibraryData } from '~/frontend/types/diagram';

// Nạp JSON theo khoa khi cần, không đưa cả ba file vào bundle đầu.
export async function loadFacultyData(facultyId: string): Promise<LibraryData> {
  if (facultyId === 'scse') {
    const scse = await import('~/frontend/views/diagram/data/scse.json');
    return scse.default as unknown as LibraryData;
  }
  if (facultyId === 'business') {
    const business = await import('~/frontend/views/diagram/data/business.json');
    return business.default as unknown as LibraryData;
  }
  const ee = await import('~/frontend/views/diagram/data/ee.json');
  return ee.default as unknown as LibraryData;
}
