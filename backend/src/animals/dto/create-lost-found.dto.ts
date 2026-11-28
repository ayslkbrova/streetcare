import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsLatitude, IsLongitude, IsNumber, IsOptional, IsString, IsUrl, MaxLength, Min, MinLength } from 'class-validator';
import { LostFoundStatus } from '../../shared/enums/lost.found.status';
import { Species } from '../../shared/enums/species.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

export class CreateLostFoundDto {
  @IsEnum(LostFoundStatus) // 'lost' | 'found'
  status: LostFoundStatus;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  petName?: string;

  @IsOptional()
  @IsEnum(Species)
  species?: Species;

  @IsOptional()
  @IsIn(['az', 'en', 'ru'])
  language?: ContentLanguage;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  breed?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(255)
  location: string;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLatitude()
  latitude?: string;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLongitude()
  longitude?: string;

  @IsString()
  @MinLength(5)
  description: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  contactPhone?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  reward?: number;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
