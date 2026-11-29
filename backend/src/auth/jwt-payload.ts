import type { UserRole } from '../database/entities/user.entity';

export interface JwtPayload {
  sub: number; // user id
  email: string;
  role: UserRole;
}
