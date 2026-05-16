import { Injectable, NotFoundException } from '@nestjs/common';
import { PostEntity } from '../database/entities/post.entity';
import { UserEntity } from '../database/entities/user.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostResponseDto } from './dto/post-response.dto';

@Injectable()
export class PostsService {
  async createPost(userId: number, createPostDto: CreatePostDto): Promise<PostResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const post = new PostEntity();
    post.user_id = userId;
    post.title = createPostDto.title;
    post.description = createPostDto.description;
    post.location = createPostDto.location || null;
    post.funding_goal = createPostDto.fundingGoal || null;
    post.status = createPostDto.status || 'ACTIVE';
    
    await post.save();

    return this.postToResponse(post, user.email);
  }

  async getAllPosts(): Promise<PostResponseDto[]> {
    const posts = await PostEntity.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return posts.map((post) => this.postToResponse(post, post.user.email));
  }

  async getPostById(postId: number): Promise<PostResponseDto> {
    const post = await PostEntity.findOne({
      where: { id: postId },
      relations: ['user'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return this.postToResponse(post, post.user.email);
  }

  async updatePost(
    postId: number,
    userId: number,
    updatePostDto: UpdatePostDto,
  ): Promise<PostResponseDto> {
    const post = await PostEntity.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.user_id !== userId) {
      throw new NotFoundException('Unauthorized to update this post');
    }

    if (updatePostDto.title) post.title = updatePostDto.title;
    if (updatePostDto.description) post.description = updatePostDto.description;
    if (updatePostDto.location) post.location = updatePostDto.location;
    if (updatePostDto.fundingGoal) post.funding_goal = updatePostDto.fundingGoal;
    if (updatePostDto.amountRaised !== undefined) post.amount_raised = updatePostDto.amountRaised;
    if (updatePostDto.status) post.status = updatePostDto.status;

    await post.save();

    const user = await UserEntity.findOne({ where: { id: userId } });
    return this.postToResponse(post, user.email);
  }

  async deletePost(postId: number, userId: number): Promise<{ message: string }> {
    const post = await PostEntity.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.user_id !== userId) {
      throw new NotFoundException('Unauthorized to delete this post');
    }

    await post.remove();
    return { message: 'Post deleted successfully' };
  }

  async getPostsByUser(userId: number): Promise<PostResponseDto[]> {
    const posts = await PostEntity.find({
      where: { user_id: userId },
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return posts.map((post) => this.postToResponse(post, post.user.email));
  }

  private postToResponse(post: PostEntity, userName: string): PostResponseDto {
    return {
      id: post.id,
      title: post.title,
      description: post.description,
      location: post.location,
      fundingGoal: post.funding_goal,
      amountRaised: post.amount_raised,
      status: post.status,
      userId: post.user_id,
      userName,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
    };
  }
}
