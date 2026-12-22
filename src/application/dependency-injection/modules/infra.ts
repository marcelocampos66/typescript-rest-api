import { container } from '../../../core/dependency-injection';
import { BrokerInstanceTokens, CacheInstanceTokens, ContainerInstanceTokens, DatabaseInstanceTokens, LoggerInstanceTokens, ConsumerInstanceTokens, CryptographyContainerInstanceTokens, ExternalServiceInstanceTokens, HttpClientInstanceTokens } from '../../../core/dependency-injection/tokens';
import { Cryptography, JwtCryptography, NodeSecureToken } from '../../../infra/cryptography';
import { SecureToken } from '../../../data/protocols/cryptography';
import { BrokerServer } from '../../../data/protocols/broker-servers';
import { RabbitMQServer } from '../../../infra/broker-servers';
import { UserCreatedConsumer } from '../../../domains/v1/users/consumers/user-created-consumer';
import { AxiosHttpClient } from '../../../infra/http-clients';
import { ViaCepAddressLookupService } from '../../../infra/external-services';
import { Cache } from '../../../data/protocols/cache';
import { InMemoryCache } from '../../../infra/cache';
import { PERMISSIONS_CACHE_TTL_MS } from '../../config/env';
import { UserRepository } from '../../../domains/v1/users/repositories';
import { ProfileRepository } from '../../../domains/v1/profiles/repositories';
import { MongoProfileRepository, MongoSessionRepository, MongoUserRepository } from '../../../infra/database/mongodb/repositories';
import { SessionRepository } from '../../../domains/v1/users/subdomains/auth/repositories';
import { TransactionHandler } from '../../../data/protocols/database';
import { MongoTransactionHandler } from '../../../infra/database/mongodb/mongo-transaction-handler';
import { AuditLogger } from '../../../data/protocols/audit';
import { MongoAuditLogger } from '../../../infra/database/mongodb/mongo-audit-logger';
import { ClientProvider } from '../../../data/protocols/database';
import { MongoClientProvider } from '../../../infra/database/mongodb/mongo-client-provider';
import { Logger } from '../../../core/protocols';
import logger from '../../config/logger';

export const registerInfraModule = () => {
  container.registerInstance<Logger>(LoggerInstanceTokens.LOGGER, logger);

  container.registerSingleton<ClientProvider>(DatabaseInstanceTokens.CLIENT_PROVIDER, MongoClientProvider);

  container.registerSingleton<TransactionHandler>(DatabaseInstanceTokens.TRANSACTION_HANDLER, MongoTransactionHandler);

  container.registerSingleton<AuditLogger>(DatabaseInstanceTokens.AUDIT_LOGGER, MongoAuditLogger);

  container.register<UserRepository>(ContainerInstanceTokens.USER_REPOSITORY_V1, MongoUserRepository);
  container.register<ProfileRepository>(ContainerInstanceTokens.PROFILE_REPOSITORY_V1, MongoProfileRepository);
  container.register<SessionRepository>(ContainerInstanceTokens.SESSION_REPOSITORY_V1, MongoSessionRepository);

  // Cryptography
  container.register<Cryptography>(CryptographyContainerInstanceTokens.CRYPTO_HELPER, Cryptography);
  container.register<JwtCryptography>(CryptographyContainerInstanceTokens.JWT_CRYPTO_HELPER, JwtCryptography);
  container.register<SecureToken>(CryptographyContainerInstanceTokens.SECURE_TOKEN, NodeSecureToken);

  container.registerInstance<Cache<Set<string>>>(
    CacheInstanceTokens.PERMISSIONS_CACHE,
    new InMemoryCache<Set<string>>(PERMISSIONS_CACHE_TTL_MS),
  );

  // Broker
  container.registerSingleton<BrokerServer>(BrokerInstanceTokens.RABBITMQ_SERVER, RabbitMQServer);

  // Consumers
  container.register<UserCreatedConsumer>(ConsumerInstanceTokens.USER_CREATED_CONSUMER, UserCreatedConsumer);

  // Http Clients
  container.registerSingleton<AxiosHttpClient>(HttpClientInstanceTokens.AXIOS_HTTP_CLIENT, AxiosHttpClient);

  // External Services
  container.register<ViaCepAddressLookupService>(ExternalServiceInstanceTokens.VIA_CEP_ADDRESS_LOOKUP_SERVICE, ViaCepAddressLookupService);
};
