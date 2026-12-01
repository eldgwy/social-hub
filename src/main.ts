import { ConsoleLogger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { ZodValidationPipe } from './common/validation/zod-validation.pipe';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new ConsoleLogger({
      json: true,
      redact: [
        'password',
        'authorization',
        'accessToken',
        'refreshToken',
        'token',
        'secret',
        'cookie',
        'databaseUrl',
        'DATABASE_URL',
        'connectionString',
      ],
    }),
  });

  app.use(helmet());

  app.enableCors({
    origin: (origin, callback) => {
      const allowedOrigins = ['http://localhost:3000'];
  
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
  
      callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useBodyParser('json', {
    limit: '100kb',
  });
  
  app.useBodyParser('urlencoded', {
    limit: '100kb',
    extended: true,
  });

  app.enableShutdownHooks();

  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  const configService = app.get(ConfigService);
  const port = configService.getOrThrow<number>('PORT');

  await app.listen(port);
}

void bootstrap();
