import { Injectable, NotFoundException } from '@nestjs/common';
import { PostEntity } from '../database/entities/post.entity';
import { PostStatus } from '../shared/enums/post.status.enum';
import { ContentLanguage } from '../shared/enums/content-language.enum';
import { assertOwner, displayName, USER_WITH_PROFILE } from '../common/user-display';
import { createLocationPoint, locationCoordinatesFromRaw } from '../shared/location-point';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostResponseDto } from './dto/post-response.dto';

@Injectable()
export class PostsService {
  async create(userId: number, dto: CreatePostDto): Promise<PostResponseDto> {
    const post = PostEntity.create({
      user_id: userId,
      title: dto.title,
      description: dto.description,
      location: dto.location ?? null,
      location_point: createLocationPoint(dto.latitude, dto.longitude),
      category: dto.category ?? null,
      language: dto.language ?? ContentLanguage.AZ,
      image_url: dto.imageUrl ?? null,
      funding_goal: dto.fundingGoal ?? null,
      status: dto.status ?? PostStatus.ACTIVE,
    });
    await post.save();
    return this.findOne(post.id);
  }

  async findAll(): Promise<PostResponseDto[]> {
    const { entities, raw } = await this.postQuery()
      .andWhere('user.is_blocked = false')
      .orderBy('post.created_at', 'DESC')
      .getRawAndEntities();
    return entities.map((post, index) =>
      this.toResponse(post, locationCoordinatesFromRaw(raw[index])),
    );
  }

  async findByUser(userId: number): Promise<PostResponseDto[]> {
    const { entities, raw } = await this.postQuery()
      .andWhere('post.user_id = :userId', { userId })
      .andWhere('user.is_blocked = false')
      .orderBy('post.created_at', 'DESC')
      .getRawAndEntities();
    return entities.map((post, index) =>
      this.toResponse(post, locationCoordinatesFromRaw(raw[index])),
    );
  }

  async findOne(id: number): Promise<PostResponseDto> {
    const { entities, raw } = await this.postQuery()
      .andWhere('post.id = :id', { id })
      .andWhere('user.is_blocked = false')
      .getRawAndEntities();
    if (!entities[0]) throw new NotFoundException('Post not found');
    return this.toResponse(entities[0], locationCoordinatesFromRaw(raw[0]));
  }

  async update(id: number, userId: number, dto: UpdatePostDto): Promise<PostResponseDto> {
    const post = await this.getOrFail(id);
    assertOwner(post.user_id, userId, 'posts');

    // `!== undefined` (not truthiness) so values like 0 or "" can be saved
    if (dto.title !== undefined) post.title = dto.title;
    if (dto.description !== undefined) post.description = dto.description;
    if (dto.location !== undefined) post.location = dto.location;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      post.location_point = createLocationPoint(dto.latitude, dto.longitude);
    }
    if (dto.category !== undefined) post.category = dto.category;
    if (dto.language !== undefined) post.language = dto.language;
    if (dto.imageUrl !== undefined) post.image_url = dto.imageUrl;
    if (dto.fundingGoal !== undefined) post.funding_goal = dto.fundingGoal;
    if (dto.status !== undefined) post.status = dto.status;

    await post.save();
    return this.findOne(id);
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const post = await this.getOrFail(id);
    assertOwner(post.user_id, userId, 'posts');
    await post.remove();
    return { message: 'Post deleted successfully' };
  }

  private async getOrFail(id: number): Promise<PostEntity> {
    const post = await PostEntity.findOne({ where: { id }, relations: USER_WITH_PROFILE });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  private postQuery() {
    return PostEntity.createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .addSelect('ST_Y(post.location_point::geometry)', 'latitude')
      .addSelect('ST_X(post.location_point::geometry)', 'longitude');
  }

  private toResponse(
    post: PostEntity,
    coordinates: { latitude: number | null; longitude: number | null },
  ): PostResponseDto {
    return {
      id: post.id,
      title: post.title,
      description: post.description,
      location: post.location,
      ...coordinates,
      category: post.category,
      language: post.language,
      imageUrl: post.image_url,
      fundingGoal: post.funding_goal,
      amountRaised: post.amount_raised,
      status: post.status,
      userId: post.user_id,
      userName: displayName(post.user),
      createdAt: post.created_at,
      updatedAt: post.updated_at,
    };
  }
}
