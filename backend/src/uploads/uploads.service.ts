import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

@Injectable()
export class UploadsService {
  private readonly bucket: string;

  constructor(
    private readonly supabase: SupabaseService,
    config: ConfigService,
  ) {
    const bucket = config.get<string>('SUPABASE_BUCKET');
    if (!bucket) throw new Error('SUPABASE_BUCKET must be configured');
    this.bucket = bucket;
  }

  /**
   * Flow:
   * 1. Frontend asks: POST /uploads/signed-url { fileName, contentType }
   * 2. Backend returns a one-time signedUrl + the final publicUrl
   * 3. Frontend PUTs the file directly to signedUrl (the file never passes through our server)
   * 4. Frontend sends publicUrl as `imageUrl` when creating a post/report
   */
  async createSignedUploadUrl(userId: number, dto: CreateUploadUrlDto) {
    // Our own unique name: avoids collisions and never trusts the user's file name
    const path = `${userId}/${randomUUID()}.${EXTENSIONS[dto.contentType]}`;

    const storage = this.supabase.getClient().storage.from(this.bucket);
    const { data, error } = await storage.createSignedUploadUrl(path);
    if (error || !data) {
      throw new InternalServerErrorException(`Could not create upload URL: ${error?.message ?? 'unknown error'}`);
    }

    const { data: pub } = storage.getPublicUrl(path);
    return {
      path,
      signedUrl: data.signedUrl,
      token: data.token,
      publicUrl: pub.publicUrl,
    };
  }
}
