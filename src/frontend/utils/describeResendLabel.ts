// Chữ trên nút gửi lại mã: có đếm ngược khi còn phải chờ.
export function describeResendLabel(secondsLeft: number): string {
  if (secondsLeft > 0) {
    return `Gửi lại mã (${secondsLeft}s)`;
  }
  return 'Gửi lại mã';
}
