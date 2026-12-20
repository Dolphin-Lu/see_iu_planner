import { QUOTA_UNLIMITED_TEXT } from '~/frontend/constants';
import type { ExtractQuota } from '~/shared/types/extraction';
import { formatDayMonthVi } from './formatDayMonthVi';

export interface QuotaDescription {
  lineText: string;
  isExhausted: boolean;
  exhaustedText: string;
}

const EMPTY_DESCRIPTION: QuotaDescription = { lineText: '', isExhausted: false, exhaustedText: '' };

export function describeQuota(quota: ExtractQuota | null): QuotaDescription {
  if (!quota) {
    return EMPTY_DESCRIPTION;
  }
  if (quota.unlimited) {
    return { lineText: QUOTA_UNLIMITED_TEXT, isExhausted: false, exhaustedText: '' };
  }
  const base = `Còn ${quota.remaining}/${quota.limit} lượt vẽ trong tháng`;
  const hasReset = quota.resetsAt !== null;
  const resetDay = formatDayMonthVi(quota.resetsAt);
  const lineText = hasReset ? `${base} (làm mới ngày ${resetDay})` : base;
  const isExhausted = quota.remaining <= 0;
  const exhaustedText = isExhausted ? `Bạn đã dùng hết ${quota.limit} lượt trong tháng này. Lượt mới có từ ngày ${resetDay}.` : '';
  return { lineText, isExhausted, exhaustedText };
}
