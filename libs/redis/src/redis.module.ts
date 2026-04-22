import { DynamicModule, Module } from '@nestjs/common';

import { REDIS_OPTIONS, RedisFactoryOptions, RedisService } from './redis.service';

@Module({})
export class RedisModule {
  static forRoot(options: RedisFactoryOptions): DynamicModule {
    return {
      module: RedisModule,
      global: true,
      providers: [{ provide: REDIS_OPTIONS, useValue: options }, RedisService],
      exports: [RedisService],
    };
  }
}
