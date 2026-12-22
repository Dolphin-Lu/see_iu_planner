export interface ProgressData {
  studentId?: string;
  major?: string;
  cohort?: string;
  english?: string;
  statusMap?: Record<string, Record<string, string>>;
  electives?: Record<string, Record<string, string>>;
  updatedAt?: string;
  [key: string]: unknown;
}

export type Role = 'student' | 'admin';

export interface SessionSubject {
  studentId: string;
  role: Role;
}

export interface AuthRecord {
  studentId: string;
  passwordHash: string;
  role?: Role;
  createdAt?: string;
  updatedAt?: string;
  resetAt?: string;
  // Co gia tri = email truong da duoc xac nhan bang OTP. Tai khoan cu chua co.
  emailVerifiedAt?: string;
}

export interface AccountSummary {
  studentId: string;
  role: Role;
  createdAt: string | null;
  updatedAt: string | null;
}

// Muc dich cua ma OTP: tach rieng de ma nay khong dung duoc cho viec khac.
export type OtpPurpose = 'register' | 'verify' | 'reset';

// Ban dang ky cho OTP: tai khoan CHUA duoc tao cho toi khi nhap dung ma.
export interface PendingRegistration {
  passwordHash: string;
  data: ProgressData | null;
}

export interface OtpRecord {
  code: string;
  email: string;
  sentAt: string;
  attempts: number;
  payload?: PendingRegistration;
}

export interface ApiErrorDetails {
  email?: string;
  retryAfterSeconds?: number;
}

export interface ApiResponse {
  ok: boolean;
  error?: string;
  code?: string;
  details?: ApiErrorDetails;
  needOtp?: boolean;
  purpose?: OtpPurpose;
  email?: string;
  resendAfterSeconds?: number;
  message?: string;
  data?: ProgressData | null;
  totalUsers?: number;
  users?: string[];
  accounts?: AccountSummary[];
  studentId?: string;
  role?: Role;
}

export interface ApiResult {
  status: number;
  body: ApiResponse;
  // Chi dung o server: co gia tri thi controller se cap cookie phien. Khong bao gio gui ra body.
  session?: SessionSubject;
  // Chi dung o server: true thi controller xoa ca hai cookie phien.
  clearSession?: boolean;
}

export interface RequestBody {
  action?: string;
  studentId?: string;
  password?: string;
  newPassword?: string;
  otp?: string;
  purpose?: string;
  data?: ProgressData;
  [key: string]: unknown;
}

export interface ApiCallResult {
  ok: boolean;
  status: number;
  body: ApiResponse;
}
