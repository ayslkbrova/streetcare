import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsLatitude, IsLongitude, IsNumber, IsOptional, IsString, IsUrl, MaxLength, Min, MinLength } from 'class-validator';
import { PostStatus } from '../../shared/enums/post.status.enum';
import { PostCategory } from '../../shared/enums/post-category.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

export class CreatePostDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLatitude()
  latitude?: string;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLongitude()
  longitude?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fundingGoal?: number;

  @IsOptional()
  @IsEnum(PostCategory)
  category?: PostCategory;

  @IsOptional()
  @IsIn(['az', 'en', 'ru'])
  language?: ContentLanguage;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;
}
