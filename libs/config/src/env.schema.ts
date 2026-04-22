import Joi from 'joi';

export const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  APP_ENV: Joi.string().valid('dev', 'test', 'staging', 'prod').default('dev'),

  INTERNAL_TOKEN: Joi.string().min(16).required(),

  GATEWAY_PORT: Joi.number().port().default(3000),
  USER_SERVICE_PORT: Joi.number().port().default(3010),
  USER_SERVICE_URL: Joi.string().uri().default('http://localhost:3010'),

  MONGO_URI: Joi.string()
    .uri({ scheme: ['mongodb', 'mongodb+srv'] })
    .required(),
  MONGO_DB_USER: Joi.string().default('hp_user'),

  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').default(''),
  REDIS_DB_SESSION: Joi.number().min(0).max(15).default(0),
  REDIS_DB_RATELIMIT: Joi.number().min(0).max(15).default(1),
  REDIS_DB_LOCK: Joi.number().min(0).max(15).default(2),
  REDIS_DB_CACHE: Joi.number().min(0).max(15).default(3),
  REDIS_DB_IDEMPOTENCY: Joi.number().min(0).max(15).default(4),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_TTL: Joi.string().default('2h'),
  JWT_REFRESH_TTL: Joi.string().default('7d'),

  WX_MINIPROGRAM_APPID: Joi.string().required(),
  WX_MINIPROGRAM_SECRET: Joi.string().required(),
  WX_MOCK: Joi.boolean().default(true),
});

export type AppEnv = {
  NODE_ENV: 'development' | 'test' | 'production';
  APP_ENV: 'dev' | 'test' | 'staging' | 'prod';
  INTERNAL_TOKEN: string;
  GATEWAY_PORT: number;
  USER_SERVICE_PORT: number;
  USER_SERVICE_URL: string;
  MONGO_URI: string;
  MONGO_DB_USER: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string;
  REDIS_DB_SESSION: number;
  REDIS_DB_RATELIMIT: number;
  REDIS_DB_LOCK: number;
  REDIS_DB_CACHE: number;
  REDIS_DB_IDEMPOTENCY: number;
  JWT_SECRET: string;
  JWT_ACCESS_TTL: string;
  JWT_REFRESH_TTL: string;
  WX_MINIPROGRAM_APPID: string;
  WX_MINIPROGRAM_SECRET: string;
  WX_MOCK: boolean;
};
