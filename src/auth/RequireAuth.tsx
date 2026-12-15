import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import { PageLoader, PageMessage } from '../components/PageState';
import { Button, ButtonLink } from '../components/ui/Button';
import { isAdmin, useSession } from './session';

/**
 * Pages that need a session. Without one, the person goes to the login and comes back
 * here afterwards. With `admin`, a signed-in non-admin sees why instead of a broken page.
 */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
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
  if (admin && !isAdmin(user)) {
    return (
      <PageMessage
        title="Admins only"
        actions={<ButtonLink to="/">Back to the catalog</ButtonLink>}
      >
        Your account can create products. Editing and deleting them is for admins.
      </PageMessage>
    );
  }
  return children;
}
