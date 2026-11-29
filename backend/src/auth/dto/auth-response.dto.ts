import { UserRole } from '../../database/entities/user.entity';

export class AuthResponseDto {
  id: number;
  email: string;
  role: UserRole;
  token: string;
  profile: {
    firstName: string;
    lastName: string;
  };
}
