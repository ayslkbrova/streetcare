import {
  BaseEntity,
  BeforeInsert,
  Column,
  Check,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ProfileEntity } from './profile.entity';
import { ShelterEntity } from './shelter.entity';
import { PostEntity } from './post.entity';
import { InjuredAnimalEntity } from './injured.animal.entity';
import { LostFoundEntity } from './lost.found.entity';
import { AdminActionEntity } from './admin-action.entity';
import { NotificationEntity } from './notification.entity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
@Check('users_notify_radius_m_check', '"notify_radius_m" BETWEEN 100 AND 5000')
export class UserEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ type: 'enum', enum: UserRole, enumName: 'users_role_enum', default: UserRole.USER })
  role: UserRole = UserRole.USER;

  @Column({ type: 'boolean', default: false })
  is_blocked = false;

  @Column({ type: 'boolean', default: true })
  notify_enabled = true;

  @Index('idx_users_notify_location_gist', { spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  notify_location: { type: 'Point'; coordinates: [number, number] } | null;

  @Column({ type: 'integer', default: 200 })
  notify_radius_m = 200;

  // select: false → the hash is never returned by normal queries
  @Column({ select: false })
  password: string;

  @OneToOne(() => ProfileEntity, (profile) => profile.user)
  profile: ProfileEntity;

  @OneToMany(() => ShelterEntity, (shelter) => shelter.user)
  shelters: ShelterEntity[];

  @OneToMany(() => PostEntity, (post) => post.user)
  posts: PostEntity[];

  @OneToMany(() => InjuredAnimalEntity, (animal) => animal.user)
  injuredAnimals: InjuredAnimalEntity[];

  @OneToMany(() => LostFoundEntity, (lostFound) => lostFound.user)
  lostFounds: LostFoundEntity[];

  @OneToMany(() => AdminActionEntity, (action) => action.admin)
  adminActions: AdminActionEntity[];

  @OneToMany(() => NotificationEntity, (notification) => notification.user)
  notifications: NotificationEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // Only on insert. The old @BeforeUpdate re-hashed the already-hashed
  // password on every save, which broke login after any user update.
  @BeforeInsert()
  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
}
