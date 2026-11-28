import { UrgencyLevel } from '../../shared/enums/urgency.level.enum';
import { InjuredAnimalStatus } from '../../shared/enums/injured.animal.status.enum';
import { LostFoundStatus } from '../../shared/enums/lost.found.status';
import { Species } from '../../shared/enums/species.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

interface OwnerInfo {
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InjuredAnimalResponseDto extends OwnerInfo {
  id: number;
  animalName: string | null;
  species: Species | null;
  language: ContentLanguage;
  condition: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  urgencyLevel: UrgencyLevel;
  fundingGoal: number | null;
  amountRaised: number;
  contactPhone: string | null;
  imageUrl: string | null;
  status: InjuredAnimalStatus;
}

export interface LostFoundResponseDto extends OwnerInfo {
  id: number;
  status: LostFoundStatus;
  petName: string | null;
  species: Species | null;
  language: ContentLanguage;
  breed: string | null;
  location: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  contactPhone: string | null;
  reward: number | null;
  imageUrl: string | null;
  isResolved: boolean;
}
