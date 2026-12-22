export enum CryptographyContainerInstanceTokens {
  CRYPTO_HELPER = 'CryptoHelper',
  JWT_CRYPTO_HELPER = 'JwtCryptoHelper',
  SECURE_TOKEN = 'SecureToken',
}

export enum ContainerInstanceTokens {
  USER_CONTROLLER_V1 = 'UserControllerV1',
  USER_SERVICE_V1 = 'UserServiceV1',
  USER_REPOSITORY_V1 = 'UserRepositoryV1',
  AUTH_CONTROLLER_V1 = 'AuthControllerV1',
  PROFILE_CONTROLLER_V1 = 'ProfileControllerV1',
  PROFILE_SERVICE_V1 = 'ProfileServiceV1',
  PROFILE_REPOSITORY_V1 = 'ProfileRepositoryV1',
  SESSION_SERVICE_V1 = 'SessionServiceV1',
  SESSION_REPOSITORY_V1 = 'SessionRepositoryV1',
}

export enum UseCasesInstanceTokens {
  SIGN_UP = 'SignUp',
  SIGN_IN = 'SignIn',
  CREATE_USER = 'CreateUser',
  ASSIGN_PROFILES = 'AssignProfiles',
  SYNC_SYSTEM_PROFILES = 'SyncSystemProfiles',
  VERIFY_SYSTEM_PROFILES = 'VerifySystemProfiles',
  MIGRATE_USERS_WITHOUT_PROFILES = 'MigrateUsersWithoutProfiles',
  GRANT_ADMIN = 'GrantAdmin',
  REFRESH_SESSION = 'RefreshSession',
  SIGN_OUT = 'SignOut',
  SIGN_OUT_EVERYWHERE = 'SignOutEverywhere',
  DISABLE_USER = 'DisableUser',
  UPDATE_USER = 'UpdateUser',
}

export enum MiddlewareInstanceTokens {
  AUTH = 'Auth',
  REQUEST_VALIDATOR = 'RequestValidator',
  AUTHORIZATION = 'Authorization',
}

export enum AuthorizationInstanceTokens {
  PERMISSION_RESOLVER = 'PermissionResolver',
  PERMISSION_CATALOG = 'PermissionCatalog',
}

export enum DatabaseInstanceTokens {
  TRANSACTION_HANDLER = 'TransactionHandler',
  CLIENT_PROVIDER = 'ClientProvider',
  AUDIT_LOGGER = 'AuditLogger',
}

export enum LoggerInstanceTokens {
  LOGGER = 'Logger',
}

export enum CacheInstanceTokens {
  PERMISSIONS_CACHE = 'PermissionsCache',
}

export enum BrokerInstanceTokens {
  RABBITMQ_SERVER = 'RabbitMQServer',
}

export enum ConsumerInstanceTokens {
  USER_CREATED_CONSUMER = 'UserCreatedConsumer',
}

export enum HttpClientInstanceTokens {
  AXIOS_HTTP_CLIENT = 'AxiosHttpClient',
}

export enum ExternalServiceInstanceTokens {
  VIA_CEP_ADDRESS_LOOKUP_SERVICE = 'ViaCepAddressLookupService',
}

export enum ConfigInstanceTokens {
  REFRESH_TOKEN_TTL_SECONDS = 'RefreshTokenTtlSeconds',
}
