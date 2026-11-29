import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { SupabaseModule } from './supabase/supabase.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { AnimalsModule } from './animals/animals.module';
import { SheltersModule } from './shelters/shelters.module';
import { CategoriesModule } from './categories/categories.module';
import { UploadsModule } from './uploads/uploads.module';
import { NearbyModule } from './nearby/nearby.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { HealthController } from './health/health.controller';
import { validateEnvironment } from './config/env.validation';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('DATABASE_URL');
        const isProd = config.get('NODE_ENV') === 'production';
        return {
          type: 'postgres' as const,
          url,
          entities: [join(__dirname, 'database/entities/*.entity.{ts,js}')],
          synchronize: config.get('DB_SYNCHRONIZE') === 'true',
          logging: !isProd ? ['error', 'warn', 'schema'] : ['error'],
          ssl: { rejectUnauthorized: false },
          extra: { max: 5 },
        };
      },
    }),
    SupabaseModule,
    AuthModule,
    UsersModule,
    PostsModule,
    AnimalsModule,
    SheltersModule,
    CategoriesModule,
    UploadsModule,
    NearbyModule,
    AdminModule,
    NotificationsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
