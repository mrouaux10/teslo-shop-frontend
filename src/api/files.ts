import { request } from './client';
import { API_URL } from './config';
import { uploadResponseSchema } from './schemas';

/** The API's limits, checked here first so nobody waits for an upload that will be rejected. */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

/** Returns the file name the product should keep. */
export async function uploadProductImage(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const { secureUrl } = await request('/files/product', uploadResponseSchema, {
    method: 'POST',
    body: form,
    auth: true,
  });
  return fileNameFromUrl(secureUrl);
}

/**
 * The API answers with a full URL built from its own HOST_API setting. Products keep just
 * the file name, like the seeded ones, so they don't depend on which host built the URL.
 */
export function fileNameFromUrl(url: string): string {
  const last = url.split(/[?#]/)[0]?.split('/').pop() ?? '';
  return decodeURIComponent(last);
}

/** Where to load a product image from: file names are served by the API. */
export function productImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_URL}/files/product/${encodeURIComponent(image)}`;
}
