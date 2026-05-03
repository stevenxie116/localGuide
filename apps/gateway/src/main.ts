import path from 'node:path';

import multipart from '@fastify/multipart';
import staticPlugin from '@fastify/static';
import { AllExceptionsFilter, ResponseInterceptor } from '@helpplay/exceptions';
import { setupSwagger } from '@helpplay/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AppModule } from './app.module';
import { registerUploadStatic } from './static-assets';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );
  const adapter = app.getHttpAdapter().getInstance();
  const adminWebRoot = path.resolve(process.cwd(), 'apps', 'admin-web', 'dist');

  await adapter.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024,
      files: 1,
    },
  });

  await adapter.register(staticPlugin, {
    root: adminWebRoot,
    prefix: '/',
    wildcard: false,
  });

  await registerUploadStatic(adapter);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  setupSwagger(app, { title: 'helpplay gateway', path: 'api-docs' });
  const port = Number(process.env.GATEWAY_PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  const logger = new Logger('gateway');
  logger.log(`listening on ${port}`);
}

void bootstrap();
