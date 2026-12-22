import { inject, injectable } from '../../../../core/dependency-injection';
import { DatabaseInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { AuditLogger } from '../../../../data/protocols/audit';
import { TransactionHandler } from '../../../../data/protocols/database';
import { Identifier } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import { Profile } from '../../../../domains/v1/profiles/entities';
import { ProfileRepository } from '../../../../domains/v1/profiles/repositories';
import { ProfileModel } from '../models';
import { MongoResult } from './mongo-repository';
import { MongoAuditedRepository } from './mongo-audited-repository';

@injectable()
export class MongoProfileRepository extends MongoAuditedRepository<Profile> implements ProfileRepository {
  constructor(
    @inject(DatabaseInstanceTokens.AUDIT_LOGGER) auditLogger: AuditLogger,
    @inject(DatabaseInstanceTokens.TRANSACTION_HANDLER) transactionHandler: TransactionHandler,
  ) {
    super(ProfileModel, auditLogger, transactionHandler);
  }

  protected toDomain(document: MongoResult<Profile>): Result<Profile> {
    const data = super.toDomain(document);

    return data && Profile.restore(data);
  }

  async listByIds(ids: Identifier[]): Promise<Result<Profile>[]> {
    if (!ids.length) {
      return [];
    }

    return this.list({ id: { in: ids } });
  }
}
