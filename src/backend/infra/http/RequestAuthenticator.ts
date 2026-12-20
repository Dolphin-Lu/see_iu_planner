import 'server-only';
import type { CookieJar } from '~/backend/infra/http/CookieJar';
import type { SessionService } from '~/backend/services/SessionService';
import type { SessionSubject } from '~/shared/types/api';

// Doc access token tu cookie cua request va doi ra nguoi dung; null neu chua dang nhap / het han.
export class RequestAuthenticator {
  constructor(
    private readonly sessions: SessionService,
    private readonly cookies: CookieJar,
  ) {}

  async authenticate(request: Request): Promise<SessionSubject | null> {
    const accessToken = this.cookies.readAccessToken(request.headers.get('cookie'));
    const subject = await this.sessions.authenticate(accessToken);
    return subject;
  }
}
