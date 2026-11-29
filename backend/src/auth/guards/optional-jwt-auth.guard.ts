import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { JwtPayload } from '../jwt-payload';

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwtAuthGuard: JwtAuthGuard) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>();
    if (!request.headers.authorization) {
      request.user = undefined;
      return true;
    }

    try {
      return await this.jwtAuthGuard.canActivate(context);
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) throw error;
      request.user = undefined;
      return true;
    }
  }
}
