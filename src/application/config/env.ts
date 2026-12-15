import 'dotenv/config';

const env = process.env;

export const APP_NAME = env.APP_NAME || 'rest-api'
export const PORT = Number(env.PORT || 8080);
export const APP_ENV = env.APP_ENV || 'dev';
export const JWT_SECRET = (env.JWT_SECRET || '');
export const MONGO_DB_NAME = (env.MONGO_DB || 'rest-api');
export const MONGO_DB_URL = (env.MONGO_DB_URL || 'mongodb://127.0.0.1:27017');
export const MONGO_DB_POOL_SIZE = Number(env.MONGO_DB_POOL_SIZE || 10);
export const DB_TIMEOUT= Number(env.DB_QUERY_TIMEOUT || 40000);
export const RABBITMQ_URI = env.RABBITMQ_URI || 'amqp://guest:guest@localhost:5672';
export const ENCRYPTION_KEY = (env.ENCRYPTION_KEY || '');
export const IV_STRING = (env.IV_STRING || '');
export const HTTP_CLIENT_TIMEOUT = Number(env.HTTP_CLIENT_TIMEOUT || 10000);
export const VIA_CEP_BASE_URL = env.VIA_CEP_BASE_URL || '';
export const ACCESS_TOKEN_TTL_SECONDS = Number(env.ACCESS_TOKEN_TTL_SECONDS || 600);
export const REFRESH_TOKEN_TTL_SECONDS = Number(env.REFRESH_TOKEN_TTL_SECONDS || 2592000);
export const PERMISSIONS_CACHE_TTL_MS = Number(env.PERMISSIONS_CACHE_TTL_MS || 60000);
