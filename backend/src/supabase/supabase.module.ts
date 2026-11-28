import { Global, Module } from '@nestjs/common';
import { SupabaseService } from './supabase.service';

@Global() // available everywhere without importing
@Module({
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule {}
