import type { ErrorDefinition } from '~/backend/constants/errors';

// Loi nghiep vu: nhan mot dinh nghia dung san tu constants/errors.ts, khong go chu/ma/status tai noi nem.
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(definition: ErrorDefinition) {
    super(definition.message);
    this.statusCode = definition.statusCode;
    this.code = definition.code;
    this.details = definition.details;
  }
}
