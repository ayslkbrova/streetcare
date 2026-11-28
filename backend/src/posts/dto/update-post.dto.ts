import { PartialType } from '@nestjs/mapped-types';
import { CreatePostDto } from './create-post.dto';

// All CreatePostDto fields become optional (validation rules are kept).
// amountRaised is intentionally NOT here: it must only change through real donations.
export class UpdatePostDto extends PartialType(CreatePostDto) {}
