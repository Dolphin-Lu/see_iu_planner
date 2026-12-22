// Dinh nghia loi dung san, gom theo tinh nang. Cau chu va ma trang thai la hop dong voi frontend: khong doi.
// Thong bao co phan thay doi thi la ham (vi du auth.loginTempLocked(15)).

export interface ErrorDefinition {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

export const request = {
  BAD_BODY: { statusCode: 400, code: 'REQUEST_BAD_BODY', message: 'Dữ liệu gửi lên không hợp lệ.' },
  FORBIDDEN_ORIGIN: { statusCode: 403, code: 'REQUEST_FORBIDDEN_ORIGIN', message: 'Yêu cầu bị từ chối (sai nguồn gốc).' },
  METHOD_NOT_ALLOWED: { statusCode: 405, code: 'REQUEST_METHOD_NOT_ALLOWED', message: 'Method not allowed' },
  ACTION_NOT_ALLOWED: { statusCode: 405, code: 'REQUEST_ACTION_NOT_ALLOWED', message: 'Method or action not allowed' },
  INTERNAL: { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Lỗi máy chủ. Vui lòng thử lại sau.' },
} satisfies Record<string, ErrorDefinition>;

export const auth = {
  UNAUTHORIZED: { statusCode: 401, code: 'AUTH_UNAUTHORIZED', message: 'Chưa đăng nhập hoặc phiên đã hết hạn.' },
  REFRESH_REJECTED: { statusCode: 401, code: 'AUTH_REFRESH_REJECTED', message: 'Chưa đăng nhập hoặc phiên đã hết hạn.' },
  REGISTER_INVALID: { statusCode: 400, code: 'AUTH_REGISTER_INVALID', message: 'MSSV không được trống và mật khẩu tối thiểu 4 ký tự.' },
  LOGIN_MISSING_FIELDS: { statusCode: 400, code: 'AUTH_LOGIN_MISSING_FIELDS', message: 'Vui lòng nhập đầy đủ MSSV và mật khẩu.' },
  STUDENT_ID_FORMAT: { statusCode: 400, code: 'AUTH_STUDENT_ID_FORMAT', message: 'MSSV chỉ gồm chữ và số, dài 4 đến 20 ký tự.' },
  PASSWORD_TOO_LONG: { statusCode: 400, code: 'AUTH_PASSWORD_TOO_LONG', message: 'Mật khẩu tối đa 128 ký tự.' },
  WRONG_PASSWORD: { statusCode: 401, code: 'AUTH_WRONG_PASSWORD', message: 'Mật khẩu không chính xác.' },
  studentExists: (studentId: string): ErrorDefinition => ({
    statusCode: 409,
    code: 'AUTH_STUDENT_EXISTS',
    message: `MSSV ${studentId} đã được đăng ký. Vui lòng chọn Đăng nhập.`,
  }),
  accountNotFound: (studentId: string): ErrorDefinition => ({
    statusCode: 404,
    code: 'AUTH_ACCOUNT_NOT_FOUND',
    message: `MSSV ${studentId} chưa có tài khoản. Hãy bấm tab Đăng ký.`,
  }),
  REGISTER_EXPIRED: {
    statusCode: 410,
    code: 'AUTH_REGISTER_EXPIRED',
    message: 'Yêu cầu đăng ký đã hết hạn. Vui lòng đăng ký lại.',
  },
  OTP_REQUIRED: { statusCode: 400, code: 'AUTH_OTP_REQUIRED', message: 'Vui lòng nhập mã OTP 6 số.' },
  OTP_PURPOSE_INVALID: { statusCode: 400, code: 'AUTH_OTP_PURPOSE_INVALID', message: 'Yêu cầu gửi lại mã không hợp lệ.' },
  ALREADY_VERIFIED: { statusCode: 409, code: 'AUTH_ALREADY_VERIFIED', message: 'Email này đã được xác nhận. Hãy đăng nhập.' },
  emailNotVerified: (email: string, retryAfterSeconds: number): ErrorDefinition => ({
    statusCode: 403,
    code: 'AUTH_EMAIL_NOT_VERIFIED',
    message: `Email ${email} chưa được xác nhận. Đã gửi mã OTP 6 số về email này, hãy nhập mã để tiếp tục.`,
    details: { email, retryAfterSeconds },
  }),
  loginTempLocked: (minutes: number): ErrorDefinition => ({
    statusCode: 429,
    code: 'AUTH_LOGIN_LOCKED',
    message: `Thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ${minutes} phút.`,
  }),
};

export const passwordReset = {
  STUDENT_ID_REQUIRED: { statusCode: 400, code: 'RESET_STUDENT_ID_REQUIRED', message: 'Vui lòng nhập MSSV.' },
  CONFIRM_INVALID: {
    statusCode: 400,
    code: 'RESET_CONFIRM_INVALID',
    message: 'Vui lòng nhập đầy đủ MSSV, mã OTP và mật khẩu mới (>= 4 ký tự).',
  },
  notRegistered: (studentId: string): ErrorDefinition => ({
    statusCode: 404,
    code: 'RESET_NOT_REGISTERED',
    message: `MSSV ${studentId} chưa đăng ký tài khoản.`,
  }),
  accountNotFound: (studentId: string): ErrorDefinition => ({
    statusCode: 404,
    code: 'RESET_ACCOUNT_NOT_FOUND',
    message: `Không tìm thấy tài khoản ${studentId}.`,
  }),
};

export const otp = {
  MAIL_NOT_CONFIGURED: {
    statusCode: 500,
    code: 'OTP_MAIL_NOT_CONFIGURED',
    message: 'Chưa cấu hình BREVO_API_KEY và BREVO_SENDER_EMAIL trên Vercel để gửi email tự động.',
  },
  ATTEMPTS_EXCEEDED: {
    statusCode: 429,
    code: 'OTP_ATTEMPTS_EXCEEDED',
    message: 'Bạn đã nhập sai mã quá 5 lần. Mã này đã bị hủy, hãy bấm Gửi lại mã để nhận mã mới.',
  },
  NO_ACTIVE_CODE: {
    statusCode: 400,
    code: 'OTP_WRONG',
    message: 'Mã OTP không đúng hoặc đã hết hạn (10 phút).',
  },
  wrong: (remaining: number): ErrorDefinition => ({
    statusCode: 400,
    code: 'OTP_WRONG',
    message: `Mã OTP không đúng hoặc đã hết hạn (10 phút). Còn ${remaining} lần thử.`,
  }),
  cooldown: (seconds: number): ErrorDefinition => ({
    statusCode: 429,
    code: 'OTP_COOLDOWN',
    message: `Vui lòng chờ ${seconds} giây rồi hãy xin mã mới.`,
    details: { retryAfterSeconds: seconds },
  }),
  mailFailed: (reasonText: string): ErrorDefinition => ({
    statusCode: 500,
    code: 'OTP_MAIL_FAILED',
    message: `Không gửi được email OTP: ${reasonText}`,
  }),
};

export const progress = {
  FOREIGN_STUDENT: { statusCode: 403, code: 'PROGRESS_FOREIGN_STUDENT', message: 'Không được ghi dữ liệu của MSSV khác.' },
} satisfies Record<string, ErrorDefinition>;

export const admin = {
  FORBIDDEN: { statusCode: 403, code: 'ADMIN_FORBIDDEN', message: 'Bạn không có quyền quản trị.' },
  RESET_INVALID: { statusCode: 400, code: 'ADMIN_RESET_INVALID', message: 'Cần MSSV và mật khẩu mới (>= 4 ký tự).' },
  accountNotFound: (studentId: string): ErrorDefinition => ({
    statusCode: 404,
    code: 'ADMIN_ACCOUNT_NOT_FOUND',
    message: `Chưa tìm thấy tài khoản MSSV ${studentId}.`,
  }),
};

export const extract = {
  TOO_BIG: { statusCode: 413, code: 'EXTRACT_TOO_BIG', message: 'File quá lớn (tối đa 4 MB).' },
  TEXT_EMPTY: { statusCode: 400, code: 'EXTRACT_TEXT_EMPTY', message: 'Chưa có nội dung để đọc. Hãy dán thông tin đăng ký học phần.' },
  TEXT_TOO_LONG: { statusCode: 413, code: 'EXTRACT_TEXT_TOO_LONG', message: 'Nội dung dán quá dài (tối đa 20000 ký tự).' },
  NOT_TIMETABLE: {
    statusCode: 422,
    code: 'EXTRACT_NOT_TIMETABLE',
    message: 'Không nhận ra thông tin đăng ký học phần trong nội dung đã dán. Hãy dán đủ các dòng môn học và buổi học.',
  },
  CURRICULUM_TEXT_TOO_LONG: {
    statusCode: 413,
    code: 'EXTRACT_CURRICULUM_TEXT_TOO_LONG',
    message: 'Chữ trong các trang đã chọn quá dài. Hãy chọn ít trang hơn rồi thử lại.',
  },
  NOT_CURRICULUM: {
    statusCode: 422,
    code: 'EXTRACT_NOT_CURRICULUM',
    message: 'Không nhận ra sơ đồ chương trình đào tạo trong các trang đã chọn. Hãy chọn đúng các trang có bảng môn học.',
  },
  PROGRAM_CHOICE_INVALID: {
    statusCode: 400,
    code: 'EXTRACT_PROGRAM_CHOICE_INVALID',
    message: 'Lần chọn chương trình không còn hiệu lực. Hãy chọn lại trang rồi đọc lại.',
  },
  PROGRAM_REREAD_LIMIT: {
    statusCode: 409,
    code: 'EXTRACT_PROGRAM_REREAD_LIMIT',
    message: 'Bạn đã chọn lại chương trình quá số lần cho phép. Hãy chọn lại trang rồi đọc lại.',
  },
  BAD_TYPE: { statusCode: 415, code: 'EXTRACT_BAD_TYPE', message: 'Chỉ nhận file PDF, PNG, JPEG hoặc WebP.' },
  NOT_FOUND: { statusCode: 404, code: 'EXTRACT_NOT_FOUND', message: 'Không tìm thấy bản trích xuất.' },
  ALREADY_CONFIRMED: { statusCode: 409, code: 'EXTRACT_ALREADY_CONFIRMED', message: 'Bản này đã được xác nhận.' },
  quotaExceeded: (resetDate: string): ErrorDefinition => ({
    statusCode: 429,
    code: 'EXTRACT_QUOTA_EXCEEDED',
    message: `Bạn đã dùng hết 3 lượt trong tháng này. Lượt mới có từ ${resetDate}.`,
  }),
  DOCUMENT_TOO_LONG: {
    statusCode: 422,
    code: 'EXTRACT_DOCUMENT_TOO_LONG',
    message: 'Tài liệu dài quá, kết quả bị cắt dở. Hãy chọn ít trang hơn rồi thử lại.',
  },
  curriculumCodeInvalid: (count: number): ErrorDefinition => ({
    statusCode: 400,
    code: 'EXTRACT_CURRICULUM_CODE_INVALID',
    message: `Còn ${count} môn chưa có mã hợp lệ. Hãy nhập mã môn (ví dụ EE101) hoặc xóa môn đó rồi xác nhận lại.`,
  }),
  READ_FAILED: { statusCode: 502, code: 'EXTRACT_READ_FAILED', message: 'Không đọc được tài liệu lúc này. Vui lòng thử lại sau.' },
  BAD_RESULT: { statusCode: 502, code: 'EXTRACT_BAD_RESULT', message: 'Không đọc được nội dung tài liệu. Hãy thử file rõ hơn.' },
  INVALID_DATA: { statusCode: 400, code: 'EXTRACT_INVALID_DATA', message: 'Dữ liệu không hợp lệ.' },
  KIND_MISMATCH: { statusCode: 400, code: 'EXTRACT_KIND_MISMATCH', message: 'Loại tài liệu không khớp với bản trích xuất.' },
  EMPTY_TIMETABLE: {
    statusCode: 400,
    code: 'EXTRACT_EMPTY_TIMETABLE',
    message: 'Thời khóa biểu chưa có buổi học nào. Hãy thêm ít nhất một buổi học có mã môn.',
  },
  EMPTY_CURRICULUM: {
    statusCode: 400,
    code: 'EXTRACT_EMPTY_CURRICULUM',
    message: 'Sơ đồ chưa có môn nào. Hãy giữ lại ít nhất một môn có mã môn hợp lệ.',
  },
  TIMETABLE_FULL: {
    statusCode: 409,
    code: 'EXTRACT_TIMETABLE_FULL',
    message: 'Thời khóa biểu đã lưu của bạn đã kín từ Thứ Hai đến Chủ nhật, tiết 1–12. Hãy xóa bớt môn và bấm Lưu lịch rồi thử lại.',
  },
  sessionOutOfGrid: (count: number): ErrorDefinition => ({
    statusCode: 400,
    code: 'EXTRACT_SESSION_OUT_OF_GRID',
    message: `Có ${count} buổi học nằm ngoài lưới (Thứ Hai đến Chủ nhật, tiết 1–12). Hãy sửa thứ/tiết hoặc bỏ buổi đó khỏi lịch rồi lưu lại.`,
  }),
  sessionsClash: (text: string): ErrorDefinition => ({
    statusCode: 400,
    code: 'EXTRACT_SESSIONS_CLASH',
    message: `Lịch còn buổi học đè giờ nhau: ${text}. Hãy chọn giữ một buổi rồi lưu lại.`,
  }),
  sessionCodeMissing: (count: number): ErrorDefinition => ({
    statusCode: 400,
    code: 'EXTRACT_SESSION_CODE_MISSING',
    message: `Có ${count} buổi học chưa có mã môn hợp lệ. Hãy nhập mã môn cho mọi buổi (ví dụ EE101) hoặc xóa buổi đó rồi xác nhận lại.`,
  }),
  invalidDataDetail: (firstErrors: string): ErrorDefinition => ({
    statusCode: 400,
    code: 'EXTRACT_INVALID_DATA',
    message: `Dữ liệu không hợp lệ: ${firstErrors}`,
  }),
};

// Ma loi ma khi tra ve phai xoa ca hai cookie phien.
export const CLEAR_SESSION_CODES: string[] = [auth.REFRESH_REJECTED.code];
