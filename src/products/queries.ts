import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { fetchProduct, fetchProducts, type ProductFilters } from '../api/products';

// Todas las keys empiezan con 'products': invalidar ['products'] refresca listas y detalles

export const productListQuery = (filters: ProductFilters) =>
  queryOptions({
    queryKey: ['products', 'list', filters],
    queryFn: ({ signal }) => fetchProducts(filters, signal),
    // Mientras carga otra página u otro filtro, se sigue viendo la grilla actual
    placeholderData: keepPreviousData,
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ['products', 'detail', slug],
    queryFn: ({ signal }) => fetchProduct(slug, signal),
  });
