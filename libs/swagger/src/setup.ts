import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export interface SwaggerSetupOptions {
  title: string;
  description?: string;
  version?: string;
  path?: string;
}

export function setupSwagger(app: INestApplication, options: SwaggerSetupOptions): void {
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd && process.env.SWAGGER_ENABLED !== 'true') {
    return;
  }
  const builder = new DocumentBuilder()
    .setTitle(options.title)
    .setDescription(options.description ?? 'helpplay API')
    .setVersion(options.version ?? '0.1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'JWT',
    );
  const document = SwaggerModule.createDocument(app, builder.build());
  SwaggerModule.setup(options.path ?? 'api-docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
