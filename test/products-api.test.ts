import { describe, expect, it } from 'vitest';

import { fileNameFromUrl, productImageUrl, uploadProductImage } from '../src/api/files';
import { fetchProducts, PAGE_SIZE } from '../src/api/products';
import { tokenStore } from '../src/auth/token';
import { json, mockApi } from './helpers/api';
import { makeProduct } from './helpers/fixtures';

describe('fetchProducts', () => {
  it('pide una página de un género y lee el total de X-Total-Count', async () => {
    const { requests } = mockApi({
      'GET /products': () => json([makeProduct()], { headers: { 'X-Total-Count': '13' } }),
    });

    const page = await fetchProducts({ gender: 'women', page: 2 });

    const params = requests[0]?.url.searchParams;
    expect(params?.get('limit')).toBe(String(PAGE_SIZE));
    expect(params?.get('offset')).toBe(String(PAGE_SIZE));
    expect(params?.get('gender')).toBe('women');
    expect(page.total).toBe(13);
    expect(page.products).toHaveLength(1);
  });

  it('deja el total en null si la API no lo manda', async () => {
    mockApi({ 'GET /products': () => json([makeProduct()]) });

    const page = await fetchProducts({ gender: null, page: 1 });

    expect(page.total).toBeNull();
  });
});

describe('imágenes de producto', () => {
  it('pide los nombres de archivo a la API y deja las URLs completas como están', () => {
    expect(productImageUrl('1740176-00-A_0_2000.jpg')).toBe(
      'http://api.test/api/files/product/1740176-00-A_0_2000.jpg',
    );
    expect(productImageUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });

  it('de una imagen subida guarda solo el nombre del archivo', () => {
    expect(fileNameFromUrl('https://api.example.com/api/files/product/abc.png')).toBe('abc.png');
    // Aunque HOST_API esté mal configurado en el servidor, el nombre sirve
    expect(fileNameFromUrl('undefined/files/product/abc.png')).toBe('abc.png');
  });

  it('sube el archivo como multipart, con el token, y devuelve su nombre', async () => {
    tokenStore.set('token-123');
    const { requests } = mockApi({
      'POST /files/product': () =>
        json({ secureUrl: 'https://api.example.com/api/files/product/1f2e.jpeg' }),
    });
    const file = new File(['image-bytes'], 'tee.jpg', { type: 'image/jpeg' });

    const name = await uploadProductImage(file);

    expect(name).toBe('1f2e.jpeg');
    const sent = requests[0];
    expect(sent?.headers.get('Authorization')).toBe('Bearer token-123');
    expect(sent?.body).toBeInstanceOf(FormData);
    expect((sent?.body as FormData).get('file')).toBe(file);
  });
});
