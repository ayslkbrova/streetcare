import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { ShelterEntity } from '../database/entities/shelter.entity';
import { locationCoordinatesFromRaw } from '../shared/location-point';
import { NearbyQueryDto } from './dto/nearby-query.dto';
import { NearbyItemType, NearbyResponseDto } from './nearby-response.dto';

const DISTANCE_EXPRESSION =
  'ST_Distance(item.location_point, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography)';
const WITHIN_EXPRESSION =
  'ST_DWithin(item.location_point, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)';

@Injectable()
export class NearbyService {
  constructor(
    @InjectRepository(InjuredAnimalEntity)
    private readonly injuredRepository: Repository<InjuredAnimalEntity>,
    @InjectRepository(LostFoundEntity)
    private readonly lostFoundRepository: Repository<LostFoundEntity>,
    @InjectRepository(ShelterEntity)
    private readonly shelterRepository: Repository<ShelterEntity>,
  ) {}

  async findNearby(query: NearbyQueryDto): Promise<NearbyResponseDto[]> {
    const requestedTypes = new Set(
      (query.types ?? 'injured,lostFound,shelter').split(',') as NearbyItemType[],
    );
    const parameters = { lat: query.lat, lng: query.lng, radius: query.radius };
    const results: NearbyResponseDto[] = [];

    if (requestedTypes.has('injured')) {
      const builder = this.injuredRepository
        .createQueryBuilder('item')
        .innerJoin('item.user', 'user')
        .addSelect('ST_Y(item.location_point::geometry)', 'latitude')
        .addSelect('ST_X(item.location_point::geometry)', 'longitude')
        .addSelect(DISTANCE_EXPRESSION, 'distance_meters')
        .where('item.location_point IS NOT NULL')
        .andWhere('item.status <> :resolvedStatus', { resolvedStatus: 'resolved' })
        .andWhere('user.is_blocked = false')
        .andWhere(WITHIN_EXPRESSION)
        .setParameters(parameters)
        .orderBy('distance_meters', 'ASC')
        .take(100);
      const { entities, raw } = await builder.getRawAndEntities();
      entities.forEach((item, index) => {
        const coordinates = locationCoordinatesFromRaw(raw[index]);
        const { latitude, longitude } = coordinates;
        if (latitude === null || longitude === null) return;
        results.push({
          type: 'injured',
          id: item.id,
          title: item.animal_name || item.condition,
          imageUrl: item.image_url,
          latitude,
          longitude,
          distanceMeters: Number(raw[index].distance_meters),
          urgencyLevel: item.urgency_level,
          status: item.status,
        });
      });
    }

    if (requestedTypes.has('lostFound')) {
      const builder = this.lostFoundRepository
        .createQueryBuilder('item')
        .innerJoin('item.user', 'user')
        .addSelect('ST_Y(item.location_point::geometry)', 'latitude')
        .addSelect('ST_X(item.location_point::geometry)', 'longitude')
        .addSelect(DISTANCE_EXPRESSION, 'distance_meters')
        .where('item.location_point IS NOT NULL')
        .andWhere('item.is_resolved = false')
        .andWhere('user.is_blocked = false')
        .andWhere(WITHIN_EXPRESSION)
        .setParameters(parameters)
        .orderBy('distance_meters', 'ASC')
        .take(100);
      const { entities, raw } = await builder.getRawAndEntities();
      entities.forEach((item, index) => {
        const coordinates = locationCoordinatesFromRaw(raw[index]);
        const { latitude, longitude } = coordinates;
        if (latitude === null || longitude === null) return;
        results.push({
          type: 'lostFound',
          id: item.id,
          title: item.pet_name || item.description,
          imageUrl: item.image_url,
          latitude,
          longitude,
          distanceMeters: Number(raw[index].distance_meters),
          status: item.status,
        });
      });
    }

    if (requestedTypes.has('shelter')) {
      const builder = this.shelterRepository
        .createQueryBuilder('item')
        .innerJoin('item.user', 'user')
        .addSelect('ST_Y(item.location_point::geometry)', 'latitude')
        .addSelect('ST_X(item.location_point::geometry)', 'longitude')
        .addSelect(DISTANCE_EXPRESSION, 'distance_meters')
        .where('item.location_point IS NOT NULL')
        .andWhere('item.status = :approvedStatus', { approvedStatus: 'approved' })
        .andWhere('user.is_blocked = false')
        .andWhere(WITHIN_EXPRESSION)
        .setParameters(parameters)
        .orderBy('distance_meters', 'ASC')
        .take(100);
      const { entities, raw } = await builder.getRawAndEntities();
      entities.forEach((item, index) => {
        const coordinates = locationCoordinatesFromRaw(raw[index]);
        const { latitude, longitude } = coordinates;
        if (latitude === null || longitude === null) return;
        results.push({
          type: 'shelter',
          id: item.id,
          title: item.title,
          imageUrl: null,
          latitude,
          longitude,
          distanceMeters: Number(raw[index].distance_meters),
          status: item.status,
        });
      });
    }

    return results.sort((left, right) => left.distanceMeters - right.distanceMeters).slice(0, 100);
  }
}
