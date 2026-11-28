import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/jwt-payload';

@Controller('uploads')
@UseGuards(JwtAuthGuard) // only logged-in users may upload
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('signed-url')
  @HttpCode(HttpStatus.CREATED)
  createSignedUrl(@CurrentUser() user: JwtPayload, @Body() dto: CreateUploadUrlDto) {
    return this.uploadsService.createSignedUploadUrl(user.sub, dto);
  }
}
