import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

import { setUnauthorizedHandler } from './api/client';
import { endSession, SESSION_EXPIRED_MESSAGE, sessionQueryKey } from './auth/session';
import { TOKEN_STORAGE_KEY } from './auth/token';
import { AppLayout } from './components/layout/AppLayout';
import { showToast } from './components/toast/toast-store';
import { CatalogPage } from './pages/CatalogPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { createQueryClient } from './query-client';

/**
 * Keeps the session honest: a 401 from any authenticated request ends it, and signing
 * in or out in another tab shows up here too.
 */
function SessionLifecycle() {
  const queryClient = useQueryClient();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void endSession(queryClient);
      showToast(SESSION_EXPIRED_MESSAGE);
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_STORAGE_KEY || event.key === null) {
        void queryClient.invalidateQueries({ queryKey: sessionQueryKey });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      setUnauthorizedHandler(null);
      window.removeEventListener('storage', onStorage);
    };
  }, [queryClient]);

  return null;
}

export function AppRoutes() {
  return (
    <>
      <SessionLifecycle />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<CatalogPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
