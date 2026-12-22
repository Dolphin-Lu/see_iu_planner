import 'server-only';
import type { OtpPurpose } from '~/shared/types/api';

export interface MailResult {
  ok: boolean;
  errorText: string;
}

const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email';
const SEND_TIMEOUT_MS = 10000;

interface OtpMailText {
  subject: string;
  title: string;
  reason: string;
}

const OTP_MAIL_TEXTS: Record<OtpPurpose, OtpMailText> = {
  reset: {
    subject: 'Mã OTP đặt lại mật khẩu',
    title: 'Đặt lại mật khẩu SEE-IU Curriculum Planner',
    reason: 'Nếu bạn không yêu cầu, hãy bỏ qua email này.',
  },
  register: {
    subject: 'Mã OTP xác nhận đăng ký',
    title: 'Xác nhận đăng ký SEE-IU Curriculum Planner',
    reason: 'Nếu bạn không đăng ký, hãy bỏ qua email này.',
  },
  verify: {
    subject: 'Mã OTP xác nhận email',
    title: 'Xác nhận email SEE-IU Curriculum Planner',
    reason: 'Nếu bạn không đăng nhập, hãy bỏ qua email này.',
  },
};

export class BrevoMailer {
  constructor(
    private readonly apiKey: string,
    private readonly senderEmail: string,
    private readonly senderName: string,
  ) {}

  isConfigured(): boolean {
    const hasKey = Boolean(this.apiKey);
    const hasSender = Boolean(this.senderEmail);
    return hasKey && hasSender;
  }

  async sendOtp(email: string, studentId: string, otp: string, purpose: OtpPurpose): Promise<MailResult> {
    const text = OTP_MAIL_TEXTS[purpose];
    const payload = {
      sender: { name: this.senderName, email: this.senderEmail },
      to: [{ email }],
      subject: `[SEE-IU Planner] ${text.subject} (${otp})`,
      htmlContent: this.buildHtml(studentId, otp, text),
    };
    const response = await fetch(BREVO_SEND_URL, {
      method: 'POST',
      headers: {
        'api-key': this.apiKey,
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (response.ok) {
      return { ok: true, errorText: '' };
    }
    const errorText = await response.text();
    return { ok: false, errorText };
  }

  private buildHtml(studentId: string, otp: string, text: OtpMailText): string {
    return `<div style="font-family:sans-serif;line-height:1.6;">
              <h2>${text.title}</h2>
              <p>Mã OTP của MSSV <strong>${studentId}</strong> là:</p>
              <div style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#1e3a8a;margin:12px 0;">${otp}</div>
              <p>Mã này có hiệu lực trong <strong>10 phút</strong>. ${text.reason}</p>
            </div>`;
  }
}
