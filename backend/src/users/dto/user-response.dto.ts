import { UserRole } from '../../database/entities/user.entity';

export class ProfileDto {
  firstName: string;
  lastName: string;
  bio: string | null;
  avatar: string | null;
  phone: string | null;
  address: string | null;
}

/** Returned only to the owner (GET /users/me) */
export class UserResponseDto {
  id: number;
  email: string;
  role: UserRole;
  profile: ProfileDto;
  createdAt: Date;
}

/** Returned to everyone (GET /users/:id) — no email, phone or address */
export class PublicUserDto {
  id: number;
  name: string;
  bio: string | null;
  avatar: string | null;
  createdAt: Date;
}
