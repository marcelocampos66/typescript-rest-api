export enum JwtCryptoTokens {
  DEFAULT_ALGORITHM = 'HS256',
}

export enum AuthMiddlewareErrors {
  MISSING_AUTH_TOKEN = 'missing auth token',
  JWT_MALFORMED= 'jwt malformed',
  OUTDATED_TOKEN = 'outdated token, sign in again',
}

export enum AuthorizationMiddlewareErrors {
  MISSING_AUTH = 'missing auth',
  INSUFFICIENT_PERMISSIONS = 'insufficient permissions',
}

export enum ContentTypeMiddlewareErrors {
  UNSUPPORTED_MEDIA_TYPE = 'Unsupported Media Type'
}
