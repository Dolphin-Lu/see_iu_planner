import { MAX_PASSWORD_LENGTH, STUDENT_ID_PATTERN } from '~/backend/config/authConfig';
import { auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';

// Kiem dinh dang MSSV va do dai mat khau truoc khi vao service. Gia tri rong de service tu bao loi cu.
export class CredentialRules {
  static assertStudentId(studentId: string): void {
    if (studentId.length === 0) {
      return;
    }
    if (!STUDENT_ID_PATTERN.test(studentId)) {
      throw new AppError(authErrors.STUDENT_ID_FORMAT);
    }
  }

  static assertPassword(password: string): void {
    if (password.length > MAX_PASSWORD_LENGTH) {
      throw new AppError(authErrors.PASSWORD_TOO_LONG);
    }
  }
}
