import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { ShelterEntity } from '../database/entities/shelter.entity';
import { NearbyController } from './nearby.controller';
import { NearbyService } from './nearby.service';

@Module({
  imports: [TypeOrmModule.forFeature([InjuredAnimalEntity, LostFoundEntity, ShelterEntity])],
  controllers: [NearbyController],
  providers: [NearbyService],
})
export class NearbyModule {}
