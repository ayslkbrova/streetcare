import { ShelterType } from '../../shared/enums/shelter.type.enum';
import { ShelterStatus } from '../../shared/enums/shelter.status.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

export class ShelterResponseDto {
  id: number;
  title: string;
  address: string;
  language: ContentLanguage;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  type: ShelterType;
  phone: string | null;
  workingHours: string | null;
  description: string | null;
  rejectionReason: string | null;
  status: ShelterStatus;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}
