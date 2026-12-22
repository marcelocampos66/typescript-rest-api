import mongoose from 'mongoose';
import { ClientProvider, ConnectionOptions } from "../../../data/protocols/database/client-provider";
import { MONGO_DB_URL, DB_TIMEOUT } from '../../../application/config/env';
import { inject, injectable } from '../../../core/dependency-injection';
import { LoggerInstanceTokens } from '../../../core/dependency-injection/tokens';
import { Logger } from '../../../core/protocols';

@injectable()
export class MongoClientProvider implements ClientProvider {
  constructor(
    @inject(LoggerInstanceTokens.LOGGER) private readonly logger: Logger,
  ) {}

  async connect(options: ConnectionOptions) {
    mongoose.Promise = global.Promise;
    mongoose.connection.on('connecting', () => {
      this.logger.info('connecting');
    });
    mongoose.connection.on('connected', () => {
      this.logger.info('connected');
    });
    mongoose.connection.on('close', () => {
      this.logger.info('connection closed');
    });
    mongoose.connection.on('reconnected', () => {
      this.logger.info('connection reconnected');
    });
    mongoose.connection.on('reconnectFailed', () => {
      this.logger.info('connection reconnectFailed');
      process.exit(1);
    });
    mongoose.connection.on('disconnecting', () => {
      this.logger.info('connection disconnecting');
    });
    mongoose.connection.on('disconnected', () => {
      this.logger.info('connection disconnected');
    });
    mongoose.connection.on('fullsetup', () => {
      this.logger.info('Connection full setup to replica set');
    });
    mongoose.connection.on('all', () => {
      this.logger.info('Connected to all replica set servers');
    });
    mongoose.connection.on('error', (error) => {
      this.logger.error('Connection error', error);
      if (error.code === 'ECONNREFUSED') {
        process.exit(1);
      }
    });
    mongoose.set("debug", options?.debug || false);
    mongoose.set("maxTimeMS", DB_TIMEOUT);

    await mongoose.connect(
      MONGO_DB_URL,
      Object.assign(
        {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          minPoolSize: 5,
          maxPoolSize: options?.maxPoolSize || 10,
        },
        options,
      ),
    );
  }

  async disconnect() {
    await mongoose.disconnect();
  }
}
