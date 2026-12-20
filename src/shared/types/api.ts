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
}

export interface AccountSummary {
  studentId: string;
  role: Role;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface OtpRecord {
  otp: string;
  email: string;
}

export interface ApiResponse {
  ok: boolean;
  error?: string;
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
  data?: ProgressData;
  [key: string]: unknown;
}

export interface ApiCallResult {
  ok: boolean;
  status: number;
  body: ApiResponse;
}
