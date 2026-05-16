export class AuthResponseDto {
  id: number;
  email: string;
  token: string;
  profile: {
    firstName: string;
    lastName: string;
  };
}
