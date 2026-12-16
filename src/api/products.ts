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
  page: number;
}

export interface ProductPage {
  products: Product[];
  // null si la API no mandó el total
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
  // La API manda el total en un header. Si no está (la versión vieja), queda en null.
  const header = headers.get('X-Total-Count');
  const total = header !== null && /^\d+$/.test(header) ? Number(header) : null;
  return { products, total };
}

export function fetchProduct(slug: string, signal?: AbortSignal) {
  return request(`/products/${encodeURIComponent(slug)}`, productSchema, { signal });
}

// Lo que acepta la API para crear un producto. Para editar, todo es opcional.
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

export function createProduct(input: ProductInput) {
  return request('/products', createdProductSchema, { method: 'POST', body: input, auth: true });
}

// Solo el dueño o un admin. Manda únicamente los campos que cambiaron.
export function updateProduct(id: string, changes: Partial<ProductInput>) {
  return request(`/products/${id}`, productSchema, { method: 'PATCH', body: changes, auth: true });
}

// Solo el dueño o un admin
export async function deleteProduct(id: string) {
  await apiRequest(`/products/${id}`, { method: 'DELETE', auth: true });
}
