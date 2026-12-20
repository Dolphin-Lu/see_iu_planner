import 'server-only';
import { progress as progressErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { ProgressRepository } from '~/backend/repositories/ProgressRepository';
import type { ApiResult, ProgressData, SessionSubject } from '~/shared/types/api';

export class ProgressService {
  constructor(private readonly progress: ProgressRepository) {}

  // MSSV chi lay tu token. claimedStudentIds la MSSV client tu khai (body / data): khac token thi 403.
  async save(subject: SessionSubject, claimedStudentIds: string[], payload: ProgressData): Promise<ApiResult> {
    for (const claimed of claimedStudentIds) {
      if (claimed && claimed !== subject.studentId) {
        throw new AppError(progressErrors.FOREIGN_STUDENT);
      }
    }
    const ownPayload: ProgressData = { ...payload, studentId: subject.studentId };
    await this.progress.save(subject.studentId, ownPayload);
    return { status: 200, body: { ok: true } };
  }

  async load(studentId: string): Promise<ProgressData | null> {
    const data = await this.progress.find(studentId);
    return data;
  }
}
