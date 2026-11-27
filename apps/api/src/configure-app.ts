import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Environment } from './config/env.validation.js';

export function configureApp(app: NestFastifyApplication) {
  const config = app.get<ConfigService<Environment, true>>(ConfigService);
  const prefix = config.get('API_PREFIX', { infer: true });
  const version = config.get('API_VERSION', { infer: true });
  const environment = config.get('NODE_ENV', { infer: true });

  app.setGlobalPrefix(prefix);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: version });
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (environment === 'development') {
    const options = new DocumentBuilder()
      .setTitle('VitraFlow API')
      .setDescription('Digital catalog and inventory management platform')
      .setVersion(version)
      .build();
    SwaggerModule.setup('docs', app, () =>
      SwaggerModule.createDocument(app, options),
    );
  }

  return {
    prefix,
    version,
    environment,
    port: config.get('PORT', { infer: true }),
    host: config.get('HOST', { infer: true }),
  };
}
