import { Injectable, Logger } from '@nestjs/common';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

/**
 * Thin wrapper over Supabase Storage (photos bucket) using the service-role
 * key, so uploads bypass RLS and go straight to a public/CDN-backed URL.
 * Video (Cloudflare R2) has its own client added when Slice 3's video lesson
 * bundle work needs it — kept separate per PRD.md section 7.2's reasoning
 * ("R2 tanpa biaya keluar data, penting untuk video").
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: SupabaseClient;
  private readonly bucket = process.env.SUPABASE_STORAGE_BUCKET_PHOTOS ?? 'photos';

  constructor() {
    this.client = createClient(
      process.env.SUPABASE_URL ?? '',
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    );
  }

  async uploadBuffer(path: string, buffer: Buffer, contentType: string): Promise<string> {
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(path, buffer, { contentType, upsert: true });
    if (error) {
      this.logger.error(`Upload failed for ${path}: ${error.message}`);
      throw error;
    }
    return this.publicUrl(path);
  }

  /** Signed upload URL for client-side direct upload (used by POST /api/uploads/signed-url in Slice 5). */
  async createSignedUploadUrl(path: string): Promise<{ uploadUrl: string; token: string }> {
    const { data, error } = await this.client.storage.from(this.bucket).createSignedUploadUrl(path);
    if (error) throw error;
    return { uploadUrl: data.signedUrl, token: data.token };
  }

  publicUrl(path: string): string {
    const { data } = this.client.storage.from(this.bucket).getPublicUrl(path);
    return data.publicUrl;
  }
}
