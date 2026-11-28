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
import { PostStatus } from '../../shared/enums/post.status.enum';
import { PostCategory } from '../../shared/enums/post-category.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';
import { decimalTransformer } from '../transformers';


@Entity('posts')
export class PostEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => UserEntity, (user) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Index({ spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  location_point: { type: 'Point'; coordinates: [number, number] } | null;

  @Column({ type: 'enum', enum: PostCategory, enumName: 'posts_category_enum', nullable: true })
  category: PostCategory | null;

  @Column({ type: 'enum', enum: ContentLanguage, enumName: 'posts_language_enum', default: ContentLanguage.AZ })
  language: ContentLanguage;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image_url: string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  funding_goal: number | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  amount_raised: number;

  @Column({
    type: 'enum',
    enum: PostStatus,
    default: PostStatus.ACTIVE,
  })
  status: PostStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}