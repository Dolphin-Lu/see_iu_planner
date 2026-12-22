import 'server-only';
import { Env } from '~/backend/config/env';
import { AdminController } from '~/backend/controllers/AdminController';
import { AuthController } from '~/backend/controllers/AuthController';
import { ExtractController } from '~/backend/controllers/ExtractController';
import { PasswordResetController } from '~/backend/controllers/PasswordResetController';
import { ProgressController } from '~/backend/controllers/ProgressController';
import { FileSignatureDetector } from '~/backend/infra/FileSignatureDetector';
import { GeminiExtractor } from '~/backend/infra/GeminiExtractor';
import { BodyReader } from '~/backend/infra/http/BodyReader';
import { CookieJar } from '~/backend/infra/http/CookieJar';
import { CorsPolicy } from '~/backend/infra/http/CorsPolicy';
import { HttpResponder } from '~/backend/infra/http/HttpResponder';
import { RequestAuthenticator } from '~/backend/infra/http/RequestAuthenticator';
import { PasswordHasher } from '~/backend/infra/PasswordHasher';
import { BrevoMailer } from '~/backend/infra/BrevoMailer';
import type { ExtractionQuotaRepository } from '~/backend/repositories/ExtractionQuotaRepository';
import type { ExtractionRepository } from '~/backend/repositories/ExtractionRepository';
import { KeyValueExtractionQuotaRepository } from '~/backend/repositories/KeyValueExtractionQuotaRepository';
import { KeyValueExtractionRepository } from '~/backend/repositories/KeyValueExtractionRepository';
import { KeyValueLoginAttemptRepository } from '~/backend/repositories/KeyValueLoginAttemptRepository';
import { KeyValueOtpRepository } from '~/backend/repositories/KeyValueOtpRepository';
import { KeyValueProgressRepository } from '~/backend/repositories/KeyValueProgressRepository';
import { KeyValueRefreshTokenRepository } from '~/backend/repositories/KeyValueRefreshTokenRepository';
import { KeyValueUserRepository } from '~/backend/repositories/KeyValueUserRepository';
import { SupabaseExtractionQuotaRepository } from '~/backend/repositories/SupabaseExtractionQuotaRepository';
import { SupabaseExtractionRepository } from '~/backend/repositories/SupabaseExtractionRepository';
import { SupabaseLoginAttemptRepository } from '~/backend/repositories/SupabaseLoginAttemptRepository';
import { SupabaseOtpRepository } from '~/backend/repositories/SupabaseOtpRepository';
import { SupabaseProgressRepository } from '~/backend/repositories/SupabaseProgressRepository';
import { SupabaseRefreshTokenRepository } from '~/backend/repositories/SupabaseRefreshTokenRepository';
import { SupabaseUserRepository } from '~/backend/repositories/SupabaseUserRepository';
import type { LoginAttemptRepository } from '~/backend/repositories/LoginAttemptRepository';
import type { OtpRepository } from '~/backend/repositories/OtpRepository';
import type { ProgressRepository } from '~/backend/repositories/ProgressRepository';
import type { RefreshTokenRepository } from '~/backend/repositories/RefreshTokenRepository';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import { ProgressRouter } from '~/backend/routes/progressRouter';
import { AdminService } from '~/backend/services/AdminService';
import { AuthService } from '~/backend/services/AuthService';
import { ExtractionService } from '~/backend/services/ExtractionService';
import { ExtractionValidator } from '~/backend/services/ExtractionValidator';
import { OtpCodeService } from '~/backend/services/OtpCodeService';
import { OtpService } from '~/backend/services/OtpService';
import { ProgressService } from '~/backend/services/ProgressService';
import { SessionService } from '~/backend/services/SessionService';
import { TokenService } from '~/backend/services/TokenService';

interface Repositories {
  users: UserRepository;
  progress: ProgressRepository;
  otps: OtpRepository;
  refreshTokens: RefreshTokenRepository;
  attempts: LoginAttemptRepository;
  extractions: ExtractionRepository;
  quota: ExtractionQuotaRepository;
}

type ContainerHolder = typeof globalThis & { __seeIuContainer?: Container };

// Composition root: noi DUY NHAT dung store, repository, service, controller. Cache tren globalThis de hot reload khong tao lai.
export class Container {
  readonly progressRouter: ProgressRouter;
  readonly extractController: ExtractController;

  static get(): Container {
    const holder = globalThis as ContainerHolder;
    if (holder.__seeIuContainer) {
      return holder.__seeIuContainer;
    }
    holder.__seeIuContainer = new Container();
    return holder.__seeIuContainer;
  }

  private constructor() {
    const repositories = Container.buildRepositories();
    const cookies = new CookieJar();
    const cors = new CorsPolicy();
    const bodies = new BodyReader();
    const users = repositories.users;
    const progressRepo = repositories.progress;
    const otpRepo = repositories.otps;
    const refreshRepo = repositories.refreshTokens;
    const attemptRepo = repositories.attempts;
    const sessions = new SessionService(refreshRepo, new TokenService());
    const authenticator = new RequestAuthenticator(sessions, cookies);
    const responder = new HttpResponder(sessions, cookies, cors);
    const mailer = new BrevoMailer(Env.brevoApiKey, Env.brevoSenderEmail, Env.brevoSenderName);
    const isLocal = Env.appEnv === 'local';
    const otpCodes = new OtpCodeService(otpRepo, mailer, isLocal);
    const authService = new AuthService(users, progressRepo, new PasswordHasher(), attemptRepo, sessions, otpCodes);
    const otpService = new OtpService(otpCodes, users, authService);
    const adminService = new AdminService(users, authService);
    const progressService = new ProgressService(progressRepo);
    const authController = new AuthController(authService, sessions, cookies, authenticator);
    const resetController = new PasswordResetController(otpService);
    const progressController = new ProgressController(progressService, authenticator);
    const adminController = new AdminController(adminService, authenticator);
    this.progressRouter = new ProgressRouter(
      authController,
      resetController,
      progressController,
      adminController,
      bodies,
      cors,
      responder,
    );
    const extractionService = new ExtractionService(
      new GeminiExtractor(),
      new ExtractionValidator(),
      repositories.extractions,
      repositories.quota,
      Env.appEnv === 'local',
    );
    this.extractController = new ExtractController(
      extractionService,
      authenticator,
      cors,
      responder,
      bodies,
      new FileSignatureDetector(),
    );
  }

  private static buildRepositories(): Repositories {
    const driver = Env.storeDriver;
    if (driver === 'supabase') {
      return Container.buildSupabaseRepositories();
    }
    return Container.buildMemoryRepositories();
  }

  private static buildSupabaseRepositories(): Repositories {
    const db = Env.getSupabase();
    return {
      users: new SupabaseUserRepository(db),
      progress: new SupabaseProgressRepository(db),
      otps: new SupabaseOtpRepository(db),
      refreshTokens: new SupabaseRefreshTokenRepository(db),
      attempts: new SupabaseLoginAttemptRepository(db),
      extractions: new SupabaseExtractionRepository(db),
      quota: new SupabaseExtractionQuotaRepository(db),
    };
  }

  private static buildMemoryRepositories(): Repositories {
    const store = Env.getStore();
    return {
      users: new KeyValueUserRepository(store),
      progress: new KeyValueProgressRepository(store),
      otps: new KeyValueOtpRepository(store),
      refreshTokens: new KeyValueRefreshTokenRepository(store),
      attempts: new KeyValueLoginAttemptRepository(store),
      extractions: new KeyValueExtractionRepository(store),
      quota: new KeyValueExtractionQuotaRepository(store),
    };
  }
}
