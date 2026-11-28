import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsLatitude, IsLongitude, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ShelterType } from '../../shared/enums/shelter.type.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

// `status` is not accepted from the client: every new shelter starts as PENDING
// and only an admin should approve it (admin role can be added later).
export class CreateShelterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsIn(['az', 'en', 'ru'])
  language?: ContentLanguage;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  address: string;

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

  @IsEnum(ShelterType) // 'shelter' | 'feeding' | 'colony'
  type: ShelterType;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  workingHours?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
