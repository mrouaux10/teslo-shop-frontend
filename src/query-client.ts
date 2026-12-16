import { QueryClient } from '@tanstack/react-query';

import { isRetryable } from './api/errors';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        // Reintenta conexiones caídas y errores del servidor, no un 404 o un 403
        retry: (failureCount, error) => isRetryable(error) && failureCount < 2,
      },
      mutations: { retry: false },
    },
  });
}
