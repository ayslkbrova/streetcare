import { InjuredAnimalStatus } from 'src/shared/enums/injured.animal.status.enum';
import { UrgencyLevel } from 'src/shared/enums/urgency.level.enum';

export class CreateInjuredAnimalDto {
  description: string;
  location: string;
  animalType?: string;
  urgencyLevel?: UrgencyLevel;
  status?: InjuredAnimalStatus;
  contact?: string;
}
