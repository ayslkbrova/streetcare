import { PostStatus } from 'src/shared/enums/post.status.enum';

export class UpdatePostDto {
  title?: string;
  description?: string;
  location?: string;
  fundingGoal?: number;
  amountRaised?: number;
  status?: PostStatus;
  category?: string;
}
