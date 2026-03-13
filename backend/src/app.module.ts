import { Module } from '@nestjs/common';

import { AppService } from './app.service';
import { SupabaseModule } from './supabase/supabase.module';

@Module({
  imports: [SupabaseModule],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
