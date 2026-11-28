import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsLatitude, IsLongitude, IsNumber, IsOptional, IsString, IsUrl, MaxLength, Min, MinLength } from 'class-validator';
import { UrgencyLevel } from '../../shared/enums/urgency.level.enum';
import { InjuredAnimalStatus } from '../../shared/enums/injured.animal.status.enum';
import { Species } from '../../shared/enums/species.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

export class CreateInjuredAnimalDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  animalName?: string;

  @IsOptional()
  @IsEnum(Species)
  species?: Species;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLatitude()
  latitude?: string;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : String(value))
  @IsLongitude()
  longitude?: string;

  @IsOptional()
  @IsIn(['az', 'en', 'ru'])
  language?: ContentLanguage;

  @IsString()
  @MinLength(5)
  condition: string;

  @IsString()
  @MinLength(2)
  @MaxLength(255)
  location: string;

  @IsOptional()
  @IsEnum(UrgencyLevel)
  urgencyLevel?: UrgencyLevel;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fundingGoal?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  contactPhone?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsEnum(InjuredAnimalStatus)
  status?: InjuredAnimalStatus;
}
