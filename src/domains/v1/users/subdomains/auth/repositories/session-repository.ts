import { Identifier } from '../../../../../../core/protocols';
import { Repository, Result } from '../../../../../../core/protocols/repository';
import { Session, SessionChanges } from '../entities';

export interface SessionRepository extends Repository<Session> {
  rotateToken(sessionId: Identifier, currentTokenHash: string, changes: SessionChanges): Promise<Result<Session> | null>;
  revokeAllForUser(userId: Identifier, exceptSessionId?: Identifier): Promise<number>;
}
