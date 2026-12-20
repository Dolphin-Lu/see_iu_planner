import 'server-only';
import { ConfigError } from '~/backend/config/ConfigError';
import { request as requestErrors } from '~/backend/constants/errors';
import type { ErrorDefinition } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';

const CONFIG_ERROR_CODE = 'CONFIG_ERROR';

// Doi moi loi thanh { statusCode, code, message, details? }. Loi la KHONG tra err.message.
export function resolveError(err: unknown): ErrorDefinition {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode, code: err.code, message: err.message, details: err.details };
  }
  if (err instanceof ConfigError) {
    return { statusCode: 500, code: CONFIG_ERROR_CODE, message: err.message };
  }
  if (err instanceof SyntaxError) {
    return requestErrors.BAD_BODY;
  }
  return requestErrors.INTERNAL;
}
