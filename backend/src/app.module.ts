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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('DATABASE_URL');
        const isProd = config.get('NODE_ENV') === 'production';
        const isLocalDb = !!url && /localhost|127\.0\.0\.1/.test(url);

        return {
          type: 'postgres' as const,
          url,
          entities: [join(__dirname, 'database/entities/*.entity.{ts,js}')],
          // synchronize auto-changes tables to match entities.
          // Handy in development, dangerous in production (can drop columns/data).
          synchronize: !isProd && config.get('DB_SYNCHRONIZE') !== 'false',
          logging: !isProd ? ['error', 'warn', 'schema'] : ['error'],
          // Supabase requires SSL; a local Docker Postgres usually doesn't support it
          ssl: isLocalDb ? false : { rejectUnauthorized: false },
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
})
export class AppModule {}
