import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateLostFoundDto } from './create-lost-found.dto';

export class UpdateLostFoundDto extends PartialType(CreateLostFoundDto) {
  /** true when the pet has been reunited / owner found */
  @IsOptional()
  @IsBoolean()
  isResolved?: boolean;
}
