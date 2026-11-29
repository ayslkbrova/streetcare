process.env.TZ = 'UTC';

import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ProductionExceptionFilter } from './common/production-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Validates every @Body() against its DTO's class-validator rules
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips fields that are not in the DTO (e.g. a forged "userId")
      forbidNonWhitelisted: true, // ...and rejects the request with 400 instead
      transform: true, // turns plain JSON into DTO class instances
    }),
  );

  const nodeEnv = config.get<string>('NODE_ENV') ?? 'development';
  const origins = (config.get<string>('FRONTEND_URL') ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (nodeEnv !== 'production') origins.push('http://localhost:3000');

  app.enableCors({
    origin: [...new Set(origins)],
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.use(helmet());
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  if (nodeEnv === 'production') app.useGlobalFilters(new ProductionExceptionFilter());

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  Logger.log(`StreetCare API listening on 0.0.0.0:${port}`, 'Bootstrap');
}
bootstrap();
