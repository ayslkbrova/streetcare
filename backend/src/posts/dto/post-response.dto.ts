import { PostStatus } from '../../shared/enums/post.status.enum';
import { PostCategory } from '../../shared/enums/post-category.enum';
import { ContentLanguage } from '../../shared/enums/content-language.enum';

export class PostResponseDto {
  id: number;
  title: string;
  description: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  category: PostCategory | null;
  language: ContentLanguage;
  imageUrl: string | null;
  fundingGoal: number | null;
  amountRaised: number;
  status: PostStatus;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}
