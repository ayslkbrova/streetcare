import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';

export enum NotificationType {
  NEARBY_INJURED = 'nearby_injured',
  NEARBY_LOST_FOUND = 'nearby_lost_found',
  SHELTER_APPROVED = 'shelter_approved',
  SHELTER_REJECTED = 'shelter_rejected',
  CONTENT_REMOVED = 'content_removed',
}

@Entity('notifications')
@Index('idx_notifications_user_read_created', ['user_id', 'read_at', 'created_at'])
export class NotificationEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'varchar', length: 40 })
  type: NotificationType;

  @Column({ type: 'varchar', length: 30, nullable: true })
  target_type: string | null;

  @Column({ type: 'integer', nullable: true })
  target_id: number | null;

  @Column({ type: 'jsonb', nullable: true })
  data: Record<string, unknown> | null;

  @Column({ type: 'timestamptz', nullable: true })
  read_at: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}
