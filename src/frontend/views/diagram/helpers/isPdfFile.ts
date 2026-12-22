const PDF_MIME = 'application/pdf';
const PDF_EXTENSION = '.pdf';

export function isPdfFile(file: File): boolean {
  if (file.type === PDF_MIME) {
    return true;
  }
  const lowerName = file.name.toLowerCase();
  return lowerName.endsWith(PDF_EXTENSION);
}
