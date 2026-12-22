import { ClientSession } from 'mongoose';
import { injectable } from '../../../core/dependency-injection';
import contextStorage from '../../../core/context/context-storage';
import { Audit, AuditLogger } from '../../../data/protocols/audit';
import { AuditModel } from './models';

@injectable()
export class MongoAuditLogger implements AuditLogger {
  async record(audit: Audit): Promise<void> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    await AuditModel.create([audit], { session: store?.session || null });
  }
}
