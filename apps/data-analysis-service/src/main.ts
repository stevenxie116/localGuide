import { AllExceptionsFilter, ResponseInterceptor } from '@helpplay/exceptions';
import { setupSwagger } from '@helpplay/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  setupSwagger(app, { title: 'data-analysis-service API', path: 'api-docs' });
  const port = Number(process.env['DATA_ANALYSIS_SERVICE_PORT'] ?? 3017);
  await app.listen(port, '0.0.0.0');
  const logger = new Logger('data-analysis-service');
  logger.log(`listening on ${port}`);
}

void bootstrap();
