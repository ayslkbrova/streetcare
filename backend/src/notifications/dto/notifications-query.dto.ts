import { IsOptional } from 'class-validator';

export class NotificationsQueryDto {
  @IsOptional()
  page?: string;

  @IsOptional()
  limit?: string;
}
