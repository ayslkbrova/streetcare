export class AnimalResponseDto {
  id: number;
  description: string;
  location: string;
  animalType?: string;
  status: string;
  userId: number;
  userName: string;
  contact?: string;
  urgencyLevel?: string;
  reward?: number;
  createdAt: Date;
  updatedAt: Date;
}
