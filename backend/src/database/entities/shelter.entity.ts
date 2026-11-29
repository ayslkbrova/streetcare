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
import { ShelterType } from '../../shared/enums/shelter.type.enum';
import { ShelterStatus } from '../../shared/enums/shelter.status.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';


@Entity('shelters')
export class ShelterEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.shelters, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 255 })
  address: string;

  @Column({ type: 'enum', enum: ContentLanguage, enumName: 'shelters_language_enum', default: ContentLanguage.AZ })
  language: ContentLanguage;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Index({ spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  location_point: { type: 'Point'; coordinates: [number, number] } | null;

  @Column({
    type: 'enum',
    enum: ShelterType,
  })
  type: ShelterType;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  working_hours: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: ShelterStatus,
    enumName: 'shelters_status_enum',
    default: ShelterStatus.PENDING,
  })
  status: ShelterStatus;

  @Column({ type: 'text', nullable: true })
  rejection_reason: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}