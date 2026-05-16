import { Injectable, NotFoundException } from '@nestjs/common';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { UserEntity } from '../database/entities/user.entity';
import { CreateInjuredAnimalDto } from './dto/create-injured-animal.dto';
import { CreateLostFoundDto } from './dto/create-lost-found.dto';
import { AnimalResponseDto } from './dto/animal-response.dto';

@Injectable()
export class AnimalsService {
  // INJURED ANIMALS
  async createInjuredAnimal(
    userId: number,
    createDto: CreateInjuredAnimalDto,
  ): Promise<AnimalResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const animal = new InjuredAnimalEntity();
    animal.user_id = userId;
    animal.description = createDto.description;
    animal.location = createDto.location;
    animal.animal_type = createDto.animalType || '';
    animal.urgency_level = createDto.urgencyLevel || 'MEDIUM';
    animal.status = createDto.status || 'REPORTED';
    animal.contact = createDto.contact || '';

    await animal.save();
    return this.injuredAnimalToResponse(animal, user.email);
  }

  async getInjuredAnimals(): Promise<AnimalResponseDto[]> {
    const animals = await InjuredAnimalEntity.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return animals.map((animal) => this.injuredAnimalToResponse(animal, animal.user.email));
  }

  async getInjuredAnimalById(animalId: number): Promise<AnimalResponseDto> {
    const animal = await InjuredAnimalEntity.findOne({
      where: { id: animalId },
      relations: ['user'],
    });

    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    return this.injuredAnimalToResponse(animal, animal.user.email);
  }

  async updateInjuredAnimal(
    animalId: number,
    userId: number,
    updateDto: Partial<CreateInjuredAnimalDto>,
  ): Promise<AnimalResponseDto> {
    const animal = await InjuredAnimalEntity.findOne({ where: { id: animalId } });
    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    if (animal.user_id !== userId) {
      throw new NotFoundException('Unauthorized');
    }

    if (updateDto.description) animal.description = updateDto.description;
    if (updateDto.location) animal.location = updateDto.location;
    if (updateDto.animalType) animal.animal_type = updateDto.animalType;
    if (updateDto.urgencyLevel) animal.urgency_level = updateDto.urgencyLevel;
    if (updateDto.status) animal.status = updateDto.status;
    if (updateDto.contact) animal.contact = updateDto.contact;

    await animal.save();

    const user = await UserEntity.findOne({ where: { id: userId } });
    return this.injuredAnimalToResponse(animal, user.email);
  }

  async deleteInjuredAnimal(animalId: number, userId: number): Promise<{ message: string }> {
    const animal = await InjuredAnimalEntity.findOne({ where: { id: animalId } });
    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    if (animal.user_id !== userId) {
      throw new NotFoundException('Unauthorized');
    }

    await animal.remove();
    return { message: 'Animal report deleted' };
  }

  // LOST/FOUND ANIMALS
  async createLostFoundAnimal(
    userId: number,
    createDto: CreateLostFoundDto,
  ): Promise<AnimalResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const animal = new LostFoundEntity();
    animal.user_id = userId;
    animal.description = createDto.description;
    animal.location = createDto.location;
    animal.animal_type = createDto.animalType || '';
    animal.status = createDto.status || 'LOST';
    animal.contact = createDto.contact || '';
    animal.reward = createDto.reward || null;

    await animal.save();
    return this.lostFoundToResponse(animal, user.email);
  }

  async getLostFoundAnimals(): Promise<AnimalResponseDto[]> {
    const animals = await LostFoundEntity.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return animals.map((animal) => this.lostFoundToResponse(animal, animal.user.email));
  }

  async getLostFoundAnimalById(animalId: number): Promise<AnimalResponseDto> {
    const animal = await LostFoundEntity.findOne({
      where: { id: animalId },
      relations: ['user'],
    });

    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    return this.lostFoundToResponse(animal, animal.user.email);
  }

  async updateLostFoundAnimal(
    animalId: number,
    userId: number,
    updateDto: Partial<CreateLostFoundDto>,
  ): Promise<AnimalResponseDto> {
    const animal = await LostFoundEntity.findOne({ where: { id: animalId } });
    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    if (animal.user_id !== userId) {
      throw new NotFoundException('Unauthorized');
    }

    if (updateDto.description) animal.description = updateDto.description;
    if (updateDto.location) animal.location = updateDto.location;
    if (updateDto.animalType) animal.animal_type = updateDto.animalType;
    if (updateDto.status) animal.status = updateDto.status;
    if (updateDto.contact) animal.contact = updateDto.contact;
    if (updateDto.reward !== undefined) animal.reward = updateDto.reward;

    await animal.save();

    const user = await UserEntity.findOne({ where: { id: userId } });
    return this.lostFoundToResponse(animal, user.email);
  }

  async deleteLostFoundAnimal(animalId: number, userId: number): Promise<{ message: string }> {
    const animal = await LostFoundEntity.findOne({ where: { id: animalId } });
    if (!animal) {
      throw new NotFoundException('Animal report not found');
    }

    if (animal.user_id !== userId) {
      throw new NotFoundException('Unauthorized');
    }

    await animal.remove();
    return { message: 'Animal report deleted' };
  }

  private injuredAnimalToResponse(animal: InjuredAnimalEntity, userName: string): AnimalResponseDto {
    return {
      id: animal.id,
      description: animal.description,
      location: animal.location,
      animalType: animal.animal_type,
      status: animal.status,
      userId: animal.user_id,
      userName,
      contact: animal.contact,
      urgencyLevel: animal.urgency_level,
      createdAt: animal.created_at,
      updatedAt: animal.updated_at,
    };
  }

  private lostFoundToResponse(animal: LostFoundEntity, userName: string): AnimalResponseDto {
    return {
      id: animal.id,
      description: animal.description,
      location: animal.location,
      animalType: animal.animal_type,
      status: animal.status,
      userId: animal.user_id,
      userName,
      contact: animal.contact,
      reward: animal.reward,
      createdAt: animal.created_at,
      updatedAt: animal.updated_at,
    };
  }
}
