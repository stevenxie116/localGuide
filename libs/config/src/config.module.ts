import { ConfigModule as NestConfigModule } from '@nestjs/config';

import { envSchema } from './env.schema';

export const AppConfigModule = NestConfigModule.forRoot({
  isGlobal: true,
  cache: true,
  validationSchema: envSchema,
  validationOptions: {
    allowUnknown: true,
    abortEarly: false,
  },
});
