import { PostStatus } from 'src/shared/enums/post.status.enum';

export class PostResponseDto {
  id: number;
  title: string;
  description: string;
  location?: string;
  fundingGoal?: number;
  amountRaised: number;
  status: PostStatus;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}
