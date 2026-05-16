import { ShelterType } from 'src/shared/enums/shelter.type.enum';
import { ShelterStatus } from 'src/shared/enums/shelter.status.enum';

export class ShelterResponseDto {
  id: number;
  title: string;
  address: string;
  location?: string;
  type: ShelterType;
  phone?: string;
  workingHours?: string;
  description?: string;
  status: ShelterStatus;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}
