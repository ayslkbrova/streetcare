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
import { UrgencyLevel } from 'src/shared/enums/urgency.level.enum';
import { InjuredAnimalStatus } from 'src/shared/enums/injured.animal.status.enum';


const decimalTransformer = {
  to: (value: number) => value,
  from: (value: string) => parseFloat(value),
};

@Entity('injured_animal')
export class InjuredAnimalEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.injuredAnimals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ length: 100, nullable: true })
  animal_name: string;

  @Column({ length: 100, nullable: true })
  species: string;

  @Column({ type: 'text', nullable: true })
  condition: string;

  @Column({ length: 255, nullable: true })
  location: string;

  @Column({
    type: 'enum',
    enum: UrgencyLevel,
    nullable: true,
  })
  urgency_level: UrgencyLevel;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  funding_goal: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  amount_raised: number;

  @Column({ length: 50, nullable: true })
  contact_phone: string;

  @Column({
    type: 'enum',
    enum: InjuredAnimalStatus,
    default: InjuredAnimalStatus.ACTIVE,
  })
  status: InjuredAnimalStatus;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}