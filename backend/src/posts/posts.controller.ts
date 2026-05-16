import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostResponseDto } from './dto/post-response.dto';

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Body() createPostDto: CreatePostDto & { userId: number },
  ): Promise<PostResponseDto> {
    const { userId, ...dto } = createPostDto;
    return this.postsService.createPost(userId, dto);
  }

  @Get()
  async getAllPosts(): Promise<PostResponseDto[]> {
    return this.postsService.getAllPosts();
  }

  @Get('user/:userId')
  async getPostsByUser(@Param('userId') userId: string): Promise<PostResponseDto[]> {
    return this.postsService.getPostsByUser(parseInt(userId));
  }

  @Get(':id')
  async getPostById(@Param('id') postId: string): Promise<PostResponseDto> {
    return this.postsService.getPostById(parseInt(postId));
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updatePost(
    @Param('id') postId: string,
    @Body() updatePostDto: UpdatePostDto & { userId: number },
  ): Promise<PostResponseDto> {
    const { userId, ...dto } = updatePostDto;
    return this.postsService.updatePost(parseInt(postId), userId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deletePost(
    @Param('id') postId: string,
    @Body() body: { userId: number },
  ): Promise<{ message: string }> {
    return this.postsService.deletePost(parseInt(postId), body.userId);
  }
}
