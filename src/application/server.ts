import 'reflect-metadata';
import 'dotenv/config';
import { container } from '../core/dependency-injection';
import { registerCoreModule, registerInfraModule, registerDomainModule } from './dependency-injection';
import logger from './config/logger';
import { ExpressServerAdapter } from './adapters';
import expressConfigRoutes from '../routes/routes'
import { ContentTypeMiddleware } from '../core/middlewares';
import { APP_NAME, PORT, MONGO_DB_NAME, MONGO_DB_POOL_SIZE, RABBITMQ_URI } from './config/env';
import { BrokerInstanceTokens, ConsumerInstanceTokens, DatabaseInstanceTokens, LoggerInstanceTokens } from '../core/dependency-injection/tokens';
import { ClientProvider } from '../data/protocols/database';
import { Logger } from '../core/protocols';
import { BrokerServer } from '../data/protocols/broker-servers';
import { UserCreatedConsumer } from '../domains/v1/users/consumers/user-created-consumer';

(async () => {
  try {
    registerCoreModule();
    registerInfraModule();
    registerDomainModule();

    const clientProvider = container.getInstance<ClientProvider>(DatabaseInstanceTokens.CLIENT_PROVIDER);
    await clientProvider.connect({
      dbName: MONGO_DB_NAME,
      appName: APP_NAME,
      maxPoolSize: MONGO_DB_POOL_SIZE,
    });

    const appLogger = container.getInstance<Logger>(LoggerInstanceTokens.LOGGER);
    const rabbitMQServer = container.getInstance<BrokerServer>(BrokerInstanceTokens.RABBITMQ_SERVER);
    await rabbitMQServer.start(RABBITMQ_URI);
    const userCreatedConsumer = container.getInstance<UserCreatedConsumer>(ConsumerInstanceTokens.USER_CREATED_CONSUMER);
    await rabbitMQServer.setupConsumers([userCreatedConsumer]);

    const server = new ExpressServerAdapter(appLogger);
    server.setupMiddlewares([ContentTypeMiddleware]);
    await server.setupRoutes(expressConfigRoutes);
    server.setupErrorHandlers();
    server.startServer(PORT);
  } catch (error) {
    logger.error('Error on server init', { error });
    process.exit(1);
  }
})();
