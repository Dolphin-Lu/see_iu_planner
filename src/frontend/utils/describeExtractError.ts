const FALLBACK_TEXT = 'Không đọc được tài liệu lúc này. Vui lòng thử lại.';

export function describeExtractError(status: number, serverText: string | undefined): string {
  if (status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  }
  if (status === 413 && serverText) {
    return serverText;
  }
  if (status === 413) {
    return 'File quá lớn (tối đa 4 MB).';
  }
  if (status === 422 && serverText) {
    return serverText;
  }
  if (status === 415) {
    return 'Chỉ nhận file PDF, PNG, JPEG hoặc WebP.';
  }
  if (status === 429) {
    return 'Bạn đã dùng hết lượt trích tài liệu trong 24 giờ (tối đa 10 lượt). Vui lòng thử lại sau.';
  }
  if (serverText) {
    return serverText;
  }
  return FALLBACK_TEXT;
}
