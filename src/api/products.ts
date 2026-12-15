import { apiRequest, parseResponse, request } from './client';
import {
  createdProductSchema,
  productListSchema,
  productSchema,
  type Gender,
  type Product,
} from './schemas';

export const PAGE_SIZE = 12;

export interface ProductFilters {
  gender: Gender | null;
  /** 1-based. */
  page: number;
}

export interface ProductPage {
  products: Product[];
  /** Products matching the filter across all pages; null if the API did not say. */
  total: number | null;
}

export async function fetchProducts(
  { gender, page }: ProductFilters,
  signal?: AbortSignal,
): Promise<ProductPage> {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (gender) params.set('gender', gender);
  const path = `/products?${params}`;

  const { data, headers } = await apiRequest(path, { signal });
  const products = parseResponse(productListSchema, data, path);
  // The body is a plain array; the API sends the total in a header.
  const header = headers.get('X-Total-Count');
  const total = header !== null && /^\d+$/.test(header) ? Number(header) : null;
  return { products, total };
}

export function fetchProduct(slug: string, signal?: AbortSignal): Promise<Product> {
  return request(`/products/${encodeURIComponent(slug)}`, productSchema, { signal });
}

/** What the API accepts to create a product; everything is optional when updating. */
export interface ProductInput {
  title: string;
  slug?: string;
  price: number;
  stock?: number;
  description?: string;
  gender: Gender;
  sizes: string[];
  tags: string[];
  images: string[];
}

export function createProduct(input: ProductInput): Promise<{ id: string; slug: string }> {
  return request('/products', createdProductSchema, { method: 'POST', body: input, auth: true });
}

/** Admins only. Sends just the fields that changed. */
export function updateProduct(id: string, changes: Partial<ProductInput>): Promise<Product> {
  return request(`/products/${id}`, productSchema, { method: 'PATCH', body: changes, auth: true });
}

/** Admins only. */
export async function deleteProduct(id: string): Promise<void> {
  await apiRequest(`/products/${id}`, { method: 'DELETE', auth: true });
}
