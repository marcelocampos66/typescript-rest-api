import { Identificator } from '../../../../../../core/protocols';
import { Repository, Result } from '../../../../../../core/protocols/repository';
import { Session, SessionChanges } from '../entities';

export interface SessionRepository extends Repository<Session> {
  rotateToken(sessionId: Identificator, currentTokenHash: string, changes: SessionChanges): Promise<Result<Session> | null>;
  revokeAllForUser(userId: Identificator, exceptSessionId?: Identificator): Promise<number>;
}
