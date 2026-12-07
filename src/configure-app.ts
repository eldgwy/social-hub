
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

import { ZodValidationPipe } from './common/validation/zod-validation.pipe';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { configureSwagger } from './configure-swagger';

export function configureApp(app: NestExpressApplication): void {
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

  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  configureSwagger(app);
}
