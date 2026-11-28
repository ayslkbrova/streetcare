import { Injectable, NotFoundException } from '@nestjs/common';
import { ShelterEntity } from '../database/entities/shelter.entity';
import { ShelterStatus } from '../shared/enums/shelter.status.enum';
import { ContentLanguage } from '../shared/enums/content-language.enum';
import { assertOwner, displayName, USER_WITH_PROFILE } from '../common/user-display';
import { createLocationPoint, locationCoordinatesFromRaw } from '../shared/location-point';
import { CreateShelterDto } from './dto/create-shelter.dto';
import { UpdateShelterDto } from './dto/update-shelter.dto';
import { ShelterResponseDto } from './dto/shelter-response.dto';

@Injectable()
export class SheltersService {
  async create(userId: number, dto: CreateShelterDto): Promise<ShelterResponseDto> {
    const shelter = ShelterEntity.create({
      user_id: userId,
      title: dto.title,
      address: dto.address,
      language: dto.language ?? ContentLanguage.AZ,
      location: dto.location ?? null,
      location_point: createLocationPoint(dto.latitude, dto.longitude),
      type: dto.type,
      phone: dto.phone ?? null,
      working_hours: dto.workingHours ?? null,
      description: dto.description ?? null,
      status: ShelterStatus.PENDING,
    });
    await shelter.save();
    return this.findOne(shelter.id);
  }

  async findAll(userId?: number): Promise<ShelterResponseDto[]> {
    const query = this.shelterQuery().orderBy('shelter.created_at', 'DESC');
    if (userId !== undefined) query.andWhere('shelter.user_id = :userId', { userId });
    const { entities, raw } = await query.getRawAndEntities();
    return entities.map((shelter, index) =>
      this.toResponse(shelter, locationCoordinatesFromRaw(raw[index])),
    );
  }

  async findOne(id: number): Promise<ShelterResponseDto> {
    const { entities, raw } = await this.shelterQuery()
      .andWhere('shelter.id = :id', { id })
      .getRawAndEntities();
    if (!entities[0]) throw new NotFoundException('Shelter not found');
    return this.toResponse(entities[0], locationCoordinatesFromRaw(raw[0]));
  }

  async update(id: number, userId: number, dto: UpdateShelterDto): Promise<ShelterResponseDto> {
    const s = await this.getOrFail(id);
    assertOwner(s.user_id, userId, 'shelters');

    if (dto.title !== undefined) s.title = dto.title;
    if (dto.address !== undefined) s.address = dto.address;
    if (dto.language !== undefined) s.language = dto.language;
    if (dto.location !== undefined) s.location = dto.location;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      s.location_point = createLocationPoint(dto.latitude, dto.longitude);
    }
    if (dto.type !== undefined) s.type = dto.type;
    if (dto.phone !== undefined) s.phone = dto.phone;
    if (dto.workingHours !== undefined) s.working_hours = dto.workingHours;
    if (dto.description !== undefined) s.description = dto.description;

    await s.save();
    return this.findOne(id);
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const s = await this.getOrFail(id);
    assertOwner(s.user_id, userId, 'shelters');
    await s.remove();
    return { message: 'Shelter deleted successfully' };
  }

  private async getOrFail(id: number): Promise<ShelterEntity> {
    const s = await ShelterEntity.findOne({ where: { id }, relations: USER_WITH_PROFILE });
    if (!s) throw new NotFoundException('Shelter not found');
    return s;
  }

  private shelterQuery() {
    return ShelterEntity.createQueryBuilder('shelter')
      .leftJoinAndSelect('shelter.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .addSelect('ST_Y(shelter.location_point::geometry)', 'latitude')
      .addSelect('ST_X(shelter.location_point::geometry)', 'longitude');
  }

  private toResponse(
    s: ShelterEntity,
    coordinates: { latitude: number | null; longitude: number | null },
  ): ShelterResponseDto {
    return {
      id: s.id,
      title: s.title,
      address: s.address,
      language: s.language,
      location: s.location,
      ...coordinates,
      type: s.type,
      phone: s.phone,
      workingHours: s.working_hours,
      description: s.description,
      status: s.status,
      userId: s.user_id,
      userName: displayName(s.user),
      createdAt: s.created_at,
      updatedAt: s.updated_at,
    };
  }
}
