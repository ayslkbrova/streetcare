import { IsIn, IsString, MaxLength } from 'class-validator';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export class CreateUploadUrlDto {
  @IsString()
  @MaxLength(200)
  fileName: string;

  @IsIn(ALLOWED_IMAGE_TYPES, { message: 'Only JPEG, PNG or WEBP images are allowed' })
  contentType: (typeof ALLOWED_IMAGE_TYPES)[number];
}
