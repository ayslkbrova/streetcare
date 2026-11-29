import { IsIn, IsOptional, IsString } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  page?: string;

  @IsOptional()
  limit?: string;
}

export class AdminSheltersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'])
  status?: 'pending' | 'approved' | 'rejected';
}

export class AdminContentQueryDto extends PaginationQueryDto {
  @IsIn(['injured', 'lostFound', 'post', 'shelter'])
  type: 'injured' | 'lostFound' | 'post' | 'shelter';

  @IsOptional()
  @IsString()
  search?: string;
}

export class AdminUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  search?: string;
}
