import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import type { SessionUser } from '../../src/api/schemas';
import { AppRoutes } from '../../src/App';
import { sessionQueryKey } from '../../src/auth/session';
import { tokenStore } from '../../src/auth/token';

interface RenderAppOptions {
  route?: string;
  // Arranca con la sesión de este usuario, como si el chequeo de sesión ya hubiera contestado
  user?: SessionUser;
}

// La app entera (rutas, layout, sesión) en `route`, con una caché nueva
export function renderApp({ route = '/', user }: RenderAppOptions = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  if (user) {
    tokenStore.set('session-token');
    queryClient.setQueryData(sessionQueryKey, user);
  }
  const events = userEvent.setup();
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...view, queryClient, user: events };
}
