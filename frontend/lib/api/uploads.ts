'use client';

import { apiClient } from '../api-client';

interface SignedUrlResponse {
  path: string;
  signedUrl: string;
  token: string;
  publicUrl: string;
}

const MAX_SIZE = 5 * 1024 * 1024; // must match the bucket limit in Supabase (5 MB)
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Uploads an image to Supabase Storage and returns its public URL.
 * Use the returned URL as `imageUrl` when creating a post/report.
 */
export async function uploadImage(file: File): Promise<{ url?: string; error?: string }> {
  if (!ALLOWED.includes(file.type)) return { error: 'Only JPEG, PNG or WEBP images are allowed' };
  if (file.size > MAX_SIZE) return { error: 'Image must be smaller than 5 MB' };

  // 1. Ask our backend for a one-time upload URL
  const signed = await apiClient.post<SignedUrlResponse>('/uploads/signed-url', {
    fileName: file.name,
    contentType: file.type,
  });
  if (signed.error || !signed.data) return { error: signed.error ?? 'Could not start upload' };

  // 2. Upload the file straight to Supabase
  const res = await fetch(signed.data.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!res.ok) return { error: 'Upload failed, please try again' };

  return { url: signed.data.publicUrl };
}
