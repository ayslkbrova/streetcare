import {
  BaseEntity,
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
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

@Entity('users')
export class UserEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToOne(() => ProfileEntity, (profile) => profile.user, { cascade: true })
  profile: ProfileEntity;

  @OneToMany(() => ShelterEntity, (shelter) => shelter.user)
  shelters: ShelterEntity[];

  @OneToMany(() => PostEntity, (post) => post.user)
  posts: PostEntity[];

  @OneToMany(() => InjuredAnimalEntity, (animal) => animal.user)
  injuredAnimals: InjuredAnimalEntity[];

  @OneToMany(() => LostFoundEntity, (lostFound) => lostFound.user)
  lostFounds: LostFoundEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (!this.password) return;
    this.password = await bcrypt.hash(this.password, 10);
  }
}