import { describe, expect, it } from 'vitest';

import { fileNameFromUrl, productImageUrl, uploadProductImage } from '../src/api/files';
import { fetchProducts, PAGE_SIZE } from '../src/api/products';
import { tokenStore } from '../src/auth/token';
import { json, mockApi } from './helpers/api';
import { makeProduct } from './helpers/fixtures';

describe('fetchProducts', () => {
  it('asks for one page of a gender and reads the total from X-Total-Count', async () => {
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

  it('leaves the total unknown when the API does not send it', async () => {
    mockApi({ 'GET /products': () => json([makeProduct()]) });

    const page = await fetchProducts({ gender: null, page: 1 });

    expect(page.total).toBeNull();
  });
});

describe('product images', () => {
  it('loads file names from the API and absolute URLs as they are', () => {
    expect(productImageUrl('1740176-00-A_0_2000.jpg')).toBe(
      'http://api.test/api/files/product/1740176-00-A_0_2000.jpg',
    );
    expect(productImageUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });

  it('keeps only the file name of an uploaded image', () => {
    expect(fileNameFromUrl('https://api.example.com/api/files/product/abc.png')).toBe('abc.png');
    // A misconfigured HOST_API on the server still yields a usable name.
    expect(fileNameFromUrl('undefined/files/product/abc.png')).toBe('abc.png');
  });

  it('uploads the file as multipart, with the token, and returns its name', async () => {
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
