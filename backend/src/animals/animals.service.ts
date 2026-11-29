import { Injectable, NotFoundException } from '@nestjs/common';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { UrgencyLevel } from '../shared/enums/urgency.level.enum';
import { InjuredAnimalStatus } from '../shared/enums/injured.animal.status.enum';
import { ContentLanguage } from '../shared/enums/content-language.enum';
import { assertOwner, displayName, USER_WITH_PROFILE } from '../common/user-display';
import { createLocationPoint, locationCoordinatesFromRaw } from '../shared/location-point';
import { CreateInjuredAnimalDto } from './dto/create-injured-animal.dto';
import { UpdateInjuredAnimalDto } from './dto/update-injured-animal.dto';
import { CreateLostFoundDto } from './dto/create-lost-found.dto';
import { UpdateLostFoundDto } from './dto/update-lost-found.dto';
import type { InjuredAnimalResponseDto, LostFoundResponseDto } from './dto/animal-response.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AnimalsService {
  constructor(private readonly notificationsService: NotificationsService) {}

  // ================= INJURED =================

  async createInjured(userId: number, dto: CreateInjuredAnimalDto): Promise<InjuredAnimalResponseDto> {
    const animal = InjuredAnimalEntity.create({
      user_id: userId,
      animal_name: dto.animalName ?? null,
      species: dto.species ?? null,
      language: dto.language ?? ContentLanguage.AZ,
      condition: dto.condition,
      location: dto.location,
      location_point: createLocationPoint(dto.latitude, dto.longitude),
      urgency_level: dto.urgencyLevel ?? UrgencyLevel.MODERATE,
      funding_goal: dto.fundingGoal ?? null,
      contact_phone: dto.contactPhone ?? null,
      image_url: dto.imageUrl ?? null,
      status: dto.status ?? InjuredAnimalStatus.ACTIVE,
    });
    await animal.save();
    void this.notificationsService.notifyNearbyInjured(animal);
    return this.findInjured(animal.id);
  }

  async findAllInjured(userId?: number): Promise<InjuredAnimalResponseDto[]> {
    const query = this.injuredQuery().orderBy('animal.created_at', 'DESC');
    if (userId !== undefined) query.andWhere('animal.user_id = :userId', { userId });
    query.andWhere('user.is_blocked = false');
    const { entities, raw } = await query.getRawAndEntities();
    return entities.map((animal, index) =>
      this.injuredToResponse(animal, locationCoordinatesFromRaw(raw[index])),
    );
  }

  async findInjured(id: number): Promise<InjuredAnimalResponseDto> {
    const { entities, raw } = await this.injuredQuery()
      .andWhere('animal.id = :id', { id })
      .andWhere('user.is_blocked = false')
      .getRawAndEntities();
    if (!entities[0]) throw new NotFoundException('Injured animal report not found');
    return this.injuredToResponse(entities[0], locationCoordinatesFromRaw(raw[0]));
  }

  async updateInjured(id: number, userId: number, dto: UpdateInjuredAnimalDto): Promise<InjuredAnimalResponseDto> {
    const a = await this.getInjuredOrFail(id);
    assertOwner(a.user_id, userId, 'reports');

    if (dto.animalName !== undefined) a.animal_name = dto.animalName;
    if (dto.species !== undefined) a.species = dto.species;
    if (dto.language !== undefined) a.language = dto.language;
    if (dto.condition !== undefined) a.condition = dto.condition;
    if (dto.location !== undefined) a.location = dto.location;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      a.location_point = createLocationPoint(dto.latitude, dto.longitude);
    }
    if (dto.urgencyLevel !== undefined) a.urgency_level = dto.urgencyLevel;
    if (dto.fundingGoal !== undefined) a.funding_goal = dto.fundingGoal;
    if (dto.contactPhone !== undefined) a.contact_phone = dto.contactPhone;
    if (dto.imageUrl !== undefined) a.image_url = dto.imageUrl;
    if (dto.status !== undefined) a.status = dto.status;

    await a.save();
    return this.findInjured(id);
  }

  async removeInjured(id: number, userId: number): Promise<{ message: string }> {
    const a = await this.getInjuredOrFail(id);
    assertOwner(a.user_id, userId, 'reports');
    await a.remove();
    return { message: 'Report deleted successfully' };
  }

  // ================= LOST / FOUND =================

  async createLostFound(userId: number, dto: CreateLostFoundDto): Promise<LostFoundResponseDto> {
    const item = LostFoundEntity.create({
      user_id: userId,
      status: dto.status,
      pet_name: dto.petName ?? null,
      species: dto.species ?? null,
      language: dto.language ?? ContentLanguage.AZ,
      breed: dto.breed ?? null,
      location: dto.location,
      location_point: createLocationPoint(dto.latitude, dto.longitude),
      description: dto.description,
      contact_phone: dto.contactPhone ?? null,
      reward: dto.reward ?? null,
      image_url: dto.imageUrl ?? null,
    });
    await item.save();
    void this.notificationsService.notifyNearbyLostFound(item);
    return this.findLostFound(item.id);
  }

  async findAllLostFound(userId?: number): Promise<LostFoundResponseDto[]> {
    const query = this.lostFoundQuery().orderBy('item.created_at', 'DESC');
    if (userId !== undefined) query.andWhere('item.user_id = :userId', { userId });
    query.andWhere('user.is_blocked = false');
    const { entities, raw } = await query.getRawAndEntities();
    return entities.map((item, index) =>
      this.lostFoundToResponse(item, locationCoordinatesFromRaw(raw[index])),
    );
  }

  async findLostFound(id: number): Promise<LostFoundResponseDto> {
    const { entities, raw } = await this.lostFoundQuery()
      .andWhere('item.id = :id', { id })
      .andWhere('user.is_blocked = false')
      .getRawAndEntities();
    if (!entities[0]) throw new NotFoundException('Lost/found report not found');
    return this.lostFoundToResponse(entities[0], locationCoordinatesFromRaw(raw[0]));
  }

  async updateLostFound(id: number, userId: number, dto: UpdateLostFoundDto): Promise<LostFoundResponseDto> {
    const i = await this.getLostFoundOrFail(id);
    assertOwner(i.user_id, userId, 'reports');

    if (dto.status !== undefined) i.status = dto.status;
    if (dto.petName !== undefined) i.pet_name = dto.petName;
    if (dto.species !== undefined) i.species = dto.species;
    if (dto.language !== undefined) i.language = dto.language;
    if (dto.breed !== undefined) i.breed = dto.breed;
    if (dto.location !== undefined) i.location = dto.location;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      i.location_point = createLocationPoint(dto.latitude, dto.longitude);
    }
    if (dto.description !== undefined) i.description = dto.description;
    if (dto.contactPhone !== undefined) i.contact_phone = dto.contactPhone;
    if (dto.reward !== undefined) i.reward = dto.reward;
    if (dto.imageUrl !== undefined) i.image_url = dto.imageUrl;
    if (dto.isResolved !== undefined) i.is_resolved = dto.isResolved;

    await i.save();
    return this.findLostFound(id);
  }

  async removeLostFound(id: number, userId: number): Promise<{ message: string }> {
    const i = await this.getLostFoundOrFail(id);
    assertOwner(i.user_id, userId, 'reports');
    await i.remove();
    return { message: 'Report deleted successfully' };
  }

  // ================= helpers =================

  private async getInjuredOrFail(id: number) {
    const a = await InjuredAnimalEntity.findOne({ where: { id }, relations: USER_WITH_PROFILE });
    if (!a) throw new NotFoundException('Injured animal report not found');
    return a;
  }

  private async getLostFoundOrFail(id: number) {
    const i = await LostFoundEntity.findOne({ where: { id }, relations: USER_WITH_PROFILE });
    if (!i) throw new NotFoundException('Lost/found report not found');
    return i;
  }

  private injuredQuery() {
    return InjuredAnimalEntity.createQueryBuilder('animal')
      .leftJoinAndSelect('animal.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .addSelect('ST_Y(animal.location_point::geometry)', 'latitude')
      .addSelect('ST_X(animal.location_point::geometry)', 'longitude');
  }

  private lostFoundQuery() {
    return LostFoundEntity.createQueryBuilder('item')
      .leftJoinAndSelect('item.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .addSelect('ST_Y(item.location_point::geometry)', 'latitude')
      .addSelect('ST_X(item.location_point::geometry)', 'longitude');
  }

  private injuredToResponse(
    a: InjuredAnimalEntity,
    coordinates: { latitude: number | null; longitude: number | null },
  ): InjuredAnimalResponseDto {
    return {
      id: a.id,
      animalName: a.animal_name,
      species: a.species,
      language: a.language,
      condition: a.condition,
      location: a.location,
      ...coordinates,
      urgencyLevel: a.urgency_level,
      fundingGoal: a.funding_goal,
      amountRaised: a.amount_raised,
      contactPhone: a.contact_phone,
      imageUrl: a.image_url,
      status: a.status,
      userId: a.user_id,
      userName: displayName(a.user),
      createdAt: a.created_at,
      updatedAt: a.updated_at,
    };
  }

  private lostFoundToResponse(
    i: LostFoundEntity,
    coordinates: { latitude: number | null; longitude: number | null },
  ): LostFoundResponseDto {
    return {
      id: i.id,
      status: i.status,
      petName: i.pet_name,
      species: i.species,
      language: i.language,
      breed: i.breed,
      location: i.location,
      ...coordinates,
      description: i.description,
      contactPhone: i.contact_phone,
      reward: i.reward,
      imageUrl: i.image_url,
      isResolved: i.is_resolved,
      userId: i.user_id,
      userName: displayName(i.user),
      createdAt: i.created_at,
      updatedAt: i.updated_at,
    };
  }
}
