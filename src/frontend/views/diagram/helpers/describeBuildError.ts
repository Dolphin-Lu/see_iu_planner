import { PICK_MAX_PAGES, SELECTION_TOO_LARGE_CODE, TEXT_SELECTION_TOO_LONG_CODE } from '~/frontend/views/diagram/constants';

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

// Câu báo lỗi khi vẽ/ghép các trang đã chọn thất bại.
export function describeBuildError(error: unknown): string {
  if (error instanceof Error && error.message === SELECTION_TOO_LARGE_CODE) {
    return `Các trang đã chọn quá nặng để gửi (tối đa 4 MB). Hãy bỏ bớt trang (đang cho phép tối đa ${PICK_MAX_PAGES} trang).`;
  }
  if (error instanceof Error && error.message === TEXT_SELECTION_TOO_LONG_CODE) {
    return 'Chữ trong các trang đã chọn quá dài để gửi. Hãy bỏ bớt trang rồi thử lại.';
  }
  return 'Không tạo được file từ các trang đã chọn. Hãy thử chọn lại.';
}
