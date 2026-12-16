import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import { PageLoader, PageMessage } from '../components/PageState';
import { Button } from '../components/ui/Button';
import { useSession } from './session';

// Para las páginas que necesitan sesión. Sin sesión se va al login y después vuelve acá.
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, status, retry } = useSession();
  const location = useLocation();

  if (status === 'pending') return <PageLoader label="Checking your session…" />;
  if (!user && status === 'error') {
    return (
      <PageMessage
        title="We couldn't check your session"
        actions={<Button onClick={() => retry()}>Try again</Button>}
      >
        The server didn't answer. Check your connection and try again.
      </PageMessage>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
