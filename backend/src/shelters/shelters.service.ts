import { Injectable, NotFoundException } from '@nestjs/common';
import { ShelterEntity } from '../database/entities/shelter.entity';
import { UserEntity } from '../database/entities/user.entity';
import { CreateShelterDto } from './dto/create-shelter.dto';
import { ShelterResponseDto } from './dto/shelter-response.dto';

@Injectable()
export class SheltersService {
  async createShelter(
    userId: number,
    createShelterDto: CreateShelterDto,
  ): Promise<ShelterResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const shelter = new ShelterEntity();
    shelter.user_id = userId;
    shelter.title = createShelterDto.title;
    shelter.address = createShelterDto.address;
    shelter.location = createShelterDto.location || null;
    shelter.type = createShelterDto.type;
    shelter.phone = createShelterDto.phone || null;
    shelter.working_hours = createShelterDto.workingHours || null;
    shelter.description = createShelterDto.description || null;
    shelter.status = createShelterDto.status || 'PENDING';

    await shelter.save();

    return this.shelterToResponse(shelter, user.email);
  }

  async getAllShelters(): Promise<ShelterResponseDto[]> {
    const shelters = await ShelterEntity.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return shelters.map((shelter) => this.shelterToResponse(shelter, shelter.user.email));
  }

  async getShelterById(shelterId: number): Promise<ShelterResponseDto> {
    const shelter = await ShelterEntity.findOne({
      where: { id: shelterId },
      relations: ['user'],
    });

    if (!shelter) {
      throw new NotFoundException('Shelter not found');
    }

    return this.shelterToResponse(shelter, shelter.user.email);
  }

  async updateShelter(
    shelterId: number,
    userId: number,
    updateShelterDto: Partial<CreateShelterDto>,
  ): Promise<ShelterResponseDto> {
    const shelter = await ShelterEntity.findOne({ where: { id: shelterId } });
    if (!shelter) {
      throw new NotFoundException('Shelter not found');
    }

    if (shelter.user_id !== userId) {
      throw new NotFoundException('Unauthorized to update this shelter');
    }

    if (updateShelterDto.title) shelter.title = updateShelterDto.title;
    if (updateShelterDto.address) shelter.address = updateShelterDto.address;
    if (updateShelterDto.location) shelter.location = updateShelterDto.location;
    if (updateShelterDto.type) shelter.type = updateShelterDto.type;
    if (updateShelterDto.phone) shelter.phone = updateShelterDto.phone;
    if (updateShelterDto.workingHours) shelter.working_hours = updateShelterDto.workingHours;
    if (updateShelterDto.description) shelter.description = updateShelterDto.description;
    if (updateShelterDto.status) shelter.status = updateShelterDto.status;

    await shelter.save();

    const user = await UserEntity.findOne({ where: { id: userId } });
    return this.shelterToResponse(shelter, user.email);
  }

  async deleteShelter(shelterId: number, userId: number): Promise<{ message: string }> {
    const shelter = await ShelterEntity.findOne({ where: { id: shelterId } });
    if (!shelter) {
      throw new NotFoundException('Shelter not found');
    }

    if (shelter.user_id !== userId) {
      throw new NotFoundException('Unauthorized to delete this shelter');
    }

    await shelter.remove();
    return { message: 'Shelter deleted successfully' };
  }

  async getSheltersByUser(userId: number): Promise<ShelterResponseDto[]> {
    const shelters = await ShelterEntity.find({
      where: { user_id: userId },
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return shelters.map((shelter) => this.shelterToResponse(shelter, shelter.user.email));
  }

  private shelterToResponse(shelter: ShelterEntity, userName: string): ShelterResponseDto {
    return {
      id: shelter.id,
      title: shelter.title,
      address: shelter.address,
      location: shelter.location,
      type: shelter.type,
      phone: shelter.phone,
      workingHours: shelter.working_hours,
      description: shelter.description,
      status: shelter.status,
      userId: shelter.user_id,
      userName,
      createdAt: shelter.created_at,
      updatedAt: shelter.updated_at,
    };
  }
}
