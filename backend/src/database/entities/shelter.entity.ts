import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { ShelterType } from 'src/shared/enums/shelter.type.enum';
import { ShelterStatus } from 'src/shared/enums/shelter.status.enum';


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

  @Column({ length: 255, nullable: true })
  location: string;

  @Column({
    type: 'enum',
    enum: ShelterType,
  })
  type: ShelterType;

  @Column({ length: 50, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true })
  working_hours: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ShelterStatus,
    default: ShelterStatus.PENDING,
  })
  status: ShelterStatus;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}