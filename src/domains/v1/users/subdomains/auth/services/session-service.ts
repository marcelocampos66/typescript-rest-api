import { inject, injectable } from '../../../../../../core/dependency-injection';
import { Identifier } from '../../../../../../core/protocols';
import { Service } from '../../../../../../core/base';
import { Result } from '../../../../../../core/protocols/repository';
import {
  ConfigInstanceTokens,
  ContainerInstanceTokens,
  CryptographyContainerInstanceTokens,
} from '../../../../../../core/dependency-injection/tokens';
import { UnauthorizedError } from '../../../../../../core/errors';
import { JwtCrypto, SecureToken } from '../../../../../../data/protocols/cryptography';
import { Session } from '../entities';
import { SessionRepository } from '../repositories';
import { AuthErrorMessages } from '../helpers/enums';

export type SessionCredentials = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

const SESSION_ID_PATTERN = /^[a-f0-9]{24}$/;

@injectable()
export class SessionService extends Service<Session> {
  constructor(
    @inject(ContainerInstanceTokens.SESSION_REPOSITORY_V1) private readonly sessionRepository: SessionRepository,
    @inject(CryptographyContainerInstanceTokens.SECURE_TOKEN) private readonly secureToken: SecureToken,
    @inject(CryptographyContainerInstanceTokens.JWT_CRYPTO_HELPER) private readonly jwtCrypto: JwtCrypto,
    @inject(ConfigInstanceTokens.REFRESH_TOKEN_TTL_SECONDS) private readonly refreshTokenTtlSeconds: number,
  ) {
    super(sessionRepository);
  }

  public async open(userId: Identifier): Promise<SessionCredentials> {
    const secret = this.secureToken.generate();
    const session = await this.repository.create(Session.create({
      userId,
      tokenHash: this.secureToken.hash(secret),
      ttlSeconds: this.refreshTokenTtlSeconds,
    }));

    return this.credentialsFor(session, secret);
  }

  public async authenticate(refreshToken: string): Promise<Result<Session>> {
    const { sessionId, secret } = this.parse(refreshToken);

    const session = await this.repository.findById(sessionId);
    if (!session) {
      throw this.invalidRefreshToken();
    }

    if (!this.secureToken.matches(secret, session.tokenHash)) {
      await this.revoke(session.id, session.userId);
      throw this.invalidRefreshToken();
    }

    if (!session.isActive()) {
      throw this.invalidRefreshToken();
    }

    return session;
  }

  public async rotate(session: Result<Session>): Promise<SessionCredentials> {
    const currentTokenHash = session.tokenHash;
    const secret = this.secureToken.generate();
    const changes = session.rotate(this.secureToken.hash(secret));

    const rotated = await this.sessionRepository.rotateToken(session.id, currentTokenHash, changes);
    if (!rotated) {
      await this.revoke(session.id, session.userId);
      throw this.invalidRefreshToken();
    }

    return this.credentialsFor(rotated, secret);
  }

  public async revoke(sessionId: Identifier, userId: Identifier): Promise<void> {
    const session = await this.repository.findById(sessionId);
    if (!session || session.userId !== userId || session.revokedAt) {
      return;
    }

    await this.repository.update(sessionId, session.revoke());
  }

  public async revokeAllForUser(userId: Identifier, exceptSessionId?: Identifier): Promise<number> {
    return this.sessionRepository.revokeAllForUser(userId, exceptSessionId);
  }

  private async credentialsFor(session: Result<Session>, secret: string): Promise<SessionCredentials> {
    const payload: Payload = { id: session.userId, sid: session.id };

    return {
      accessToken: await this.jwtCrypto.encrypt(payload),
      refreshToken: `${session.id}.${secret}`,
      expiresIn: this.jwtCrypto.getExpiresIn(),
    };
  }

  private parse(refreshToken: string): { sessionId: Identifier; secret: string } {
    const separator = refreshToken.indexOf('.');
    const sessionId = refreshToken.slice(0, separator);
    const secret = refreshToken.slice(separator + 1);

    if (separator < 0 || !SESSION_ID_PATTERN.test(sessionId) || !secret) {
      throw this.invalidRefreshToken();
    }

    return { sessionId, secret };
  }

  private invalidRefreshToken(): UnauthorizedError {
    return new UnauthorizedError(AuthErrorMessages.invalidRefreshToken);
  }
}
