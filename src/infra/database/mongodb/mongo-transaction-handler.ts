import mongoose from 'mongoose';
import { injectable } from '../../../core/dependency-injection';
import contextStorage from '../../../core/context/context-storage';
import { TransactionHandler } from '../../../data/protocols/database';

@injectable()
export class MongoTransactionHandler implements TransactionHandler {
  async run<T>(work: () => Promise<T>): Promise<T> {
    const session = await mongoose.connection.startSession();

    try {
      let result: T;
      await session.withTransaction(async () => {
        const currentContext = (contextStorage.getStore() ?? {}) as Record<string, unknown>;
        result = await contextStorage.store({ ...currentContext, session }, work);
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}
