process.env.TZ = 'UTC';

import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validates every @Body() against its DTO's class-validator rules
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips fields that are not in the DTO (e.g. a forged "userId")
      forbidNonWhitelisted: true, // ...and rejects the request with 400 instead
      transform: true, // turns plain JSON into DTO class instances
    }),
  );

  const origins = (process.env.FRONTEND_URL ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  Logger.log(`StreetCare API running on http://localhost:${port}`, 'Bootstrap');
}
bootstrap();
