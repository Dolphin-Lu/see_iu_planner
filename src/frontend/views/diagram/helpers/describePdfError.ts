// Câu báo lỗi tiếng Việt khi mở/đọc PDF thất bại.
export function describePdfError(error: unknown): string {
  const name = readErrorName(error);
  if (name === 'PasswordException') {
    return 'File PDF này có mật khẩu. Hãy gỡ mật khẩu rồi chọn lại.';
  }
  if (name === 'InvalidPDFException') {
    return 'File PDF bị hỏng hoặc không đúng định dạng PDF.';
  }
  if (name === 'MissingPDFException') {
    return 'Không tìm thấy nội dung PDF trong file này.';
  }
  return 'Không mở được file PDF này. Hãy thử file khác.';
}

function readErrorName(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }
  return '';
}
