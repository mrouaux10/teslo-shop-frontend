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
  /** Starts signed in as this user, as if the session check had already answered. */
  user?: SessionUser;
}

/** The whole app (routes, layout, session) at `route`, with a fresh cache. */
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
