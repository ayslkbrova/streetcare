import { PostStatus } from 'src/shared/enums/post.status.enum';

export class CreatePostDto {
  title: string;
  description: string;
  location?: string;
  fundingGoal?: number;
  status?: PostStatus;
  category?: string;
}
