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

export interface AuthRecord {
  studentId: string;
  passwordHash: string;
  createdAt?: string;
  resetAt?: string;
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
}

export interface ApiResult {
  status: number;
  body: ApiResponse;
}

export interface RequestBody {
  action?: string;
  studentId?: string;
  password?: string;
  newPassword?: string;
  otp?: string;
  adminKey?: string;
  data?: ProgressData;
  [key: string]: unknown;
}

export interface ApiCallResult {
  ok: boolean;
  status: number;
  body: ApiResponse;
}
