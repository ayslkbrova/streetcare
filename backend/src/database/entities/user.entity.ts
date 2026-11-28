import {
  BaseEntity,
  BeforeInsert,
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
