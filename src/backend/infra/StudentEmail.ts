import { SCHOOL_EMAIL_DOMAIN } from '~/backend/config/authConfig';

// Email trường cố định theo MSSV, người dùng không tự nhập.
export class StudentEmail {
  static forStudent(studentId: string): string {
    const localPart = studentId.toLowerCase();
    return `${localPart}@${SCHOOL_EMAIL_DOMAIN}`;
  }
}
