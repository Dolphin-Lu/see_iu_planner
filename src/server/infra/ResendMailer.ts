import 'server-only';

export interface MailResult {
  ok: boolean;
  errorText: string;
}

export class ResendMailer {
  constructor(
    private readonly apiKey: string,
    private readonly fromEmail: string,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async sendOtp(email: string, studentId: string, otp: string): Promise<MailResult> {
    const payload = {
      from: this.fromEmail,
      to: [email],
      subject: `[SEE-IU Planner] Mã OTP đặt lại mật khẩu (${otp})`,
      html: this.buildHtml(studentId, otp),
    };
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      return { ok: true, errorText: '' };
    }
    const errorText = await response.text();
    return { ok: false, errorText };
  }

  private buildHtml(studentId: string, otp: string): string {
    return `<div style="font-family:sans-serif;line-height:1.6;">
              <h2>Đặt lại mật khẩu SEE-IU Curriculum Planner</h2>
              <p>Mã OTP của MSSV <strong>${studentId}</strong> là:</p>
              <div style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#1e3a8a;margin:12px 0;">${otp}</div>
              <p>Mã này có hiệu lực trong <strong>10 phút</strong>. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
            </div>`;
  }
}
