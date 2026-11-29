import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { JwtPayload } from '../jwt-payload';
import { DataSource } from 'typeorm';
import { UserEntity } from '../../database/entities/user.entity';

/**
 * Checks the "Authorization: Bearer <token>" header.
 * If the token is valid, puts the payload on request.user so
 * controllers can read it with @CurrentUser().
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing access token');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const user = await this.dataSource.getRepository(UserEntity).findOne({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, is_blocked: true },
    });
    if (!user) throw new UnauthorizedException('User not found');
    if (user.is_blocked) throw new ForbiddenException('Account is blocked');
    request.user = { sub: user.id, email: user.email, role: user.role };
    return true;
  }
}
