import 'server-only';
import crypto from 'crypto';

export class PasswordHasher {
  hash(password: string): string {
    const hasher = crypto.createHash('sha256');
    hasher.update(String(password));
    return hasher.digest('hex');
  }
}
