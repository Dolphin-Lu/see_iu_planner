import { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from '~/frontend/constants';

function readExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex < 0) {
    return '';
  }
  const extension = fileName.slice(dotIndex + 1);
  return extension.toLowerCase();
}

function hasAllowedType(file: File): boolean {
  if (ALLOWED_MIME_TYPES.includes(file.type)) {
    return true;
  }
  const extension = readExtension(file.name);
  return ALLOWED_EXTENSIONS.includes(extension);
}

// Tra ve cau bao loi tieng Viet, hoac null neu file hop le.
export function validateUploadFile(file: File): string | null {
  if (file.size === 0) {
    return 'File rỗng, vui lòng chọn file khác.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File quá lớn (tối đa ${MAX_UPLOAD_MB} MB).`;
  }
  if (!hasAllowedType(file)) {
    return 'Chỉ nhận file PDF, PNG, JPEG hoặc WebP.';
  }
  return null;
}
