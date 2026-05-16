import { ShelterType } from 'src/shared/enums/shelter.type.enum';
import { ShelterStatus } from 'src/shared/enums/shelter.status.enum';

export class CreateShelterDto {
  title: string;
  address: string;
  location?: string;
  type: ShelterType;
  phone?: string;
  workingHours?: string;
  description?: string;
  status?: ShelterStatus;
}
