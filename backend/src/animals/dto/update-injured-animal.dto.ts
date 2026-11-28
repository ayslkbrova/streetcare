import { PartialType } from '@nestjs/mapped-types';
import { CreateInjuredAnimalDto } from './create-injured-animal.dto';

export class UpdateInjuredAnimalDto extends PartialType(CreateInjuredAnimalDto) {}
