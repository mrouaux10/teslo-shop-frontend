import { request } from './client';
import { API_URL } from './config';
import { uploadResponseSchema } from './schemas';

// Los límites de la API. Se chequean antes de subir para no esperar un rechazo seguro.
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

// Devuelve el nombre de archivo que guarda el producto
export async function uploadProductImage(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { secureUrl } = await request('/files/product', uploadResponseSchema, {
    method: 'POST',
    body: form,
    auth: true,
  });
  return fileNameFromUrl(secureUrl);
}

// La API devuelve una URL armada con su propia variable HOST_API. El producto guarda solo
// el nombre del archivo, como los del seed, para no depender de qué host armó la URL.
export function fileNameFromUrl(url: string) {
  const last = url.split(/[?#]/)[0]?.split('/').pop() ?? '';
  return decodeURIComponent(last);
}

export function productImageUrl(image: string) {
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_URL}/files/product/${encodeURIComponent(image)}`;
}
