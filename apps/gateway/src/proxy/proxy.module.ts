import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';

import { ProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';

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

export const INTERNAL_TOKEN_PROVIDER = Symbol('INTERNAL_TOKEN');
export const USER_SERVICE_URL_PROVIDER = Symbol('USER_SERVICE_URL');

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
      useFactory: () => {
        const url = process.env.USER_SERVICE_URL;
        if (!url || url.trim().length === 0) {
          throw new Error('[gateway] 环境变量 USER_SERVICE_URL 未设置');
        }
        return url;
      },
    },
  ],
})
export class ProxyModule {}
