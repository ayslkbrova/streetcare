import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { UrgencyLevel } from '../../shared/enums/urgency.level.enum';
import { InjuredAnimalStatus } from '../../shared/enums/injured.animal.status.enum';
import { Species } from '../../shared/enums/species.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';
import { decimalTransformer } from '../transformers';

@Entity('injured_animal')
export class InjuredAnimalEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.injuredAnimals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'varchar', length: 100, nullable: true })
  animal_name: string | null;

  @Column({ type: 'enum', enum: Species, enumName: 'injured_animal_species_enum', nullable: true })
  species: Species | null;

  @Column({ type: 'enum', enum: ContentLanguage, enumName: 'injured_animal_language_enum', default: ContentLanguage.AZ })
  language: ContentLanguage;

  @Column({ type: 'text' })
  condition: string;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Index({ spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  location_point: { type: 'Point'; coordinates: [number, number] } | null;

  @Column({ type: 'enum', enum: UrgencyLevel, default: UrgencyLevel.MODERATE })
  urgency_level: UrgencyLevel;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, transformer: decimalTransformer })
  funding_goal: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  amount_raised: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  contact_phone: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image_url: string | null;

  @Column({ type: 'enum', enum: InjuredAnimalStatus, default: InjuredAnimalStatus.ACTIVE })
  status: InjuredAnimalStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
