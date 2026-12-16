import { keepPreviousData, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchProduct,
  fetchProducts,
  type ProductFilters,
  type ProductPage,
} from '../api/products';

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

export function useProduct(slug: string) {
  const queryClient = useQueryClient();
  return useQuery({
    ...productQuery(slug),
    // Si el producto ya vino en una página del catálogo, se muestra al instante
    // mientras llega el detalle
    placeholderData: () => {
      const lists = queryClient.getQueriesData<ProductPage>({ queryKey: ['products', 'list'] });
      for (const [, page] of lists) {
        const product = page?.products.find((item) => item.slug === slug);
        if (product) return product;
      }
    },
  });
}
