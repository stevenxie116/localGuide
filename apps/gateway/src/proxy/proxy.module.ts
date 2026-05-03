import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';

import { ProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';
import {
  COMMON_SERVICE_URL_PROVIDER,
  DATA_ANALYSIS_SERVICE_URL_PROVIDER,
  EMERGENCY_SERVICE_URL_PROVIDER,
  ESCORT_SERVICE_URL_PROVIDER,
  EVALUATION_SERVICE_URL_PROVIDER,
  INTERNAL_TOKEN_PROVIDER,
  ORDER_SERVICE_URL_PROVIDER,
  PAYMENT_SERVICE_URL_PROVIDER,
  SERVICE_BOOKING_SERVICE_URL_PROVIDER,
  USER_SERVICE_URL_PROVIDER,
} from './proxy.tokens';

function requireEnv(name: string, forbiddenValues: string[] = []): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`[gateway] 环境变量 ${name} 未设置`);
  }
  if (forbiddenValues.includes(value)) {
    throw new Error(`[gateway] 环境变量 ${name} 使用了默认占位值，请修改为实际值`);
  }
  return value;
}

@Module({
  imports: [
    AuthModule.forGateway({
      secret: requireEnv('JWT_SECRET', ['replace-me-with-32-bytes-random-string']),
      accessTtl: process.env.JWT_ACCESS_TTL ?? '2h',
      refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
    }),
  ],
  controllers: [ProxyController],
  providers: [
    ProxyService,
    {
      provide: INTERNAL_TOKEN_PROVIDER,
      useFactory: () => requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    },
    {
      provide: USER_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('USER_SERVICE_URL'),
    },
    {
      provide: ESCORT_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('ESCORT_SERVICE_URL'),
    },
    {
      provide: SERVICE_BOOKING_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('SERVICE_BOOKING_SERVICE_URL'),
    },
    {
      provide: ORDER_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('ORDER_SERVICE_URL'),
    },
    {
      provide: PAYMENT_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('PAYMENT_SERVICE_URL'),
    },
    {
      provide: EMERGENCY_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('EMERGENCY_SERVICE_URL'),
    },
    {
      provide: EVALUATION_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('EVALUATION_SERVICE_URL'),
    },
    {
      provide: DATA_ANALYSIS_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('DATA_ANALYSIS_SERVICE_URL'),
    },
    {
      provide: COMMON_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('COMMON_SERVICE_URL'),
    },
  ],
})
export class ProxyModule {}
