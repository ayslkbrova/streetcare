import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Server-side Supabase client. Uses the SECRET (service_role) key,
 * so it must only ever live in the backend — never send it to the frontend.
 */
@Injectable()
export class SupabaseService {
  private readonly client: SupabaseClient;

  constructor(config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL');
    const key =
      config.get<string>('SUPABASE_SERVICE_KEY') ||
      config.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) {
      throw new Error(
        'SUPABASE_URL and SUPABASE_SERVICE_KEY (or SUPABASE_SERVICE_ROLE_KEY) must be configured',
      );
    }
    this.client = createClient(url, key, { auth: { persistSession: false } });
  }

  getClient(): SupabaseClient {
    return this.client;
  }
}
