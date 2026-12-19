interface EnglishNoticeProps {
  english: string;
}

export function EnglishNotice({ english }: EnglishNoticeProps) {
  const isVisible = english !== 'AE1';
  const hiddenClass = isVisible ? '' : 'hidden ';
  const className = `${hiddenClass}bg-warning-soft border border-warning-soft rounded-card p-4 text-sm text-warning flex items-start gap-3`;
  return (
    <div id="englishNotice" className={className}>
      <svg className="w-5 h-5 text-warning shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div>
        <strong className="font-semibold">
          Lưu ý lộ trình tiếng Anh (<span id="englishNoticeLevel">{english}</span>):
        </strong>{' '}
        Bản demo này hiển thị khung môn học chuẩn theo lộ trình <strong>AE1</strong>. Theo Handbook 2024, sinh viên đầu vào IE2/IE1/IE0 cần hoàn thành thêm các lớp Intensive English (không tính vào 152 tín chỉ tốt nghiệp) trước khi vào học chính khóa.
      </div>
    </div>
  );
}
