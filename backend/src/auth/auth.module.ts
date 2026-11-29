import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { OptionalJwtAuthGuard } from './guards/optional-jwt-auth.guard';

// @Global so every module can use JwtAuthGuard without re-importing AuthModule
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret || secret.length < 32) {
          throw new Error('JWT_SECRET must be configured and at least 32 characters long');
        }
        const expiresIn = config.get<string>('JWT_EXPIRES_IN');
        if (!expiresIn) throw new Error('JWT_EXPIRES_IN must be configured');
        return {
          secret,
          signOptions: { expiresIn: expiresIn as JwtSignOptions['expiresIn'] },
        };
      },
    }),
  ],
  providers: [AuthService, JwtAuthGuard, RolesGuard, OptionalJwtAuthGuard],
  controllers: [AuthController],
  exports: [AuthService, JwtAuthGuard, RolesGuard, OptionalJwtAuthGuard, JwtModule],
})
export class AuthModule {}
