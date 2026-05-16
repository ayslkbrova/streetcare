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
import { LostFoundStatus } from 'src/shared/enums/lost.found.status';



@Entity('lost_found')
export class LostFoundEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.lostFounds, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ length: 100, nullable: true })
  pet_name: string;

  @Column({ length: 100, nullable: true })
  species: string;

  @Column({ length: 100, nullable: true })
  breed: string;

  @Column({ length: 255, nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 50, nullable: true })
  contact_phone: string;

  @Column({
    type: 'enum',
    enum: LostFoundStatus,
  })
  status: LostFoundStatus;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}