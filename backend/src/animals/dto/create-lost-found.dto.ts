import { LostFoundStatus } from 'src/shared/enums/lost.found.status';

export class CreateLostFoundDto {
  description: string;
  location: string;
  animalType?: string;
  status?: LostFoundStatus;
  contact?: string;
  reward?: number;
}
