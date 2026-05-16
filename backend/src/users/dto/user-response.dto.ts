export class UserResponseDto {
  id: number;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    bio?: string;
    avatar?: string;
    phone?: string;
    address?: string;
  };
  createdAt: Date;
}
