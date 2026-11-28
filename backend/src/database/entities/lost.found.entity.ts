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
import { LostFoundStatus } from '../../shared/enums/lost.found.status';
import { Species } from '../../shared/enums/species.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';
import { decimalTransformer } from '../transformers';

@Entity('lost_found')
export class LostFoundEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.lostFounds, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'enum', enum: LostFoundStatus })
  status: LostFoundStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  pet_name: string | null;

  @Column({ type: 'enum', enum: Species, enumName: 'lost_found_species_enum', nullable: true })
  species: Species | null;

  @Column({ type: 'enum', enum: ContentLanguage, enumName: 'lost_found_language_enum', default: ContentLanguage.AZ })
  language: ContentLanguage;

  @Column({ type: 'varchar', length: 100, nullable: true })
  breed: string | null;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Index({ spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  location_point: { type: 'Point'; coordinates: [number, number] } | null;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  contact_phone: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, transformer: decimalTransformer })
  reward: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image_url: string | null;

  @Column({ default: false })
  is_resolved: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
