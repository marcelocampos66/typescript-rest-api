import { injectable } from '../../../../core/dependency-injection';
import { Identifier } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import { Session, SessionChanges } from '../../../../domains/v1/users/subdomains/auth/entities';
import { SessionRepository } from '../../../../domains/v1/users/subdomains/auth/repositories';
import { SessionModel } from '../models';
import { MongoRepository, MongoResult } from './mongo-repository';

@injectable()
export class MongoSessionRepository extends MongoRepository<Session> implements SessionRepository {
  constructor() {
    super(SessionModel);
  }

  protected toDomain(document: MongoResult<Session>): Result<Session> {
    const data = super.toDomain(document);

    return data && Session.restore({ ...data, userId: data.userId && String(data.userId) });
  }

  async rotateToken(sessionId: Identifier, currentTokenHash: string, changes: SessionChanges): Promise<Result<Session> | null> {
    return this.updateOne(
      { id: sessionId, tokenHash: currentTokenHash, revokedAt: null },
      changes,
    );
  }

  async revokeAllForUser(userId: Identifier, exceptSessionId?: Identifier): Promise<number> {
    return this.updateMany(
      {
        userId,
        revokedAt: null,
        ...(exceptSessionId && { id: { not: exceptSessionId } }),
      },
      { revokedAt: new Date() },
    );
  }
}
