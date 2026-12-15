import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { checkStatus, login, type Credentials } from '../api/auth';
import { ApiError } from '../api/errors';
import type { SessionUser } from '../api/schemas';
import { showToast } from '../components/toast/toast-store';
import { tokenStore } from './token';

export const sessionQueryKey = ['session'] as const;

export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';

/**
 * The signed-in user, or null.
 *
 * Tokens last 2 hours and /auth/check-status hands out a new one, so asking it again every
 * 30 minutes, and when the tab regains focus after 5 minutes, keeps the session alive
 * while the app is open. A token that already expired comes back as a 401: the session
 * just ends.
 */
export const sessionQueryOptions = queryOptions({
  queryKey: sessionQueryKey,
  queryFn: async ({ signal }): Promise<SessionUser | null> => {
    if (!tokenStore.get()) return null;
    try {
      const { user, token } = await checkStatus(signal);
      tokenStore.set(token);
      return user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        tokenStore.clear();
        showToast(SESSION_EXPIRED_MESSAGE);
        return null;
      }
      throw error;
    }
  },
  staleTime: 5 * 60_000,
  refetchInterval: 30 * 60_000,
  refetchOnWindowFocus: true,
});

export function useSession() {
  const query = useQuery(sessionQueryOptions);
  return {
    user: query.data ?? null,
    status: query.status,
    error: query.error,
    retry: query.refetch,
  };
}

export const isAdmin = (user: SessionUser | null): boolean => !!user?.roles.includes('admin');

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      tokenStore.set(await login(credentials));
      // The login answer has no name or roles; check-status has both, and a fresh token.
      try {
        const { user, token } = await checkStatus();
        tokenStore.set(token);
        return user;
      } catch (error) {
        tokenStore.clear();
        throw error;
      }
    },
    onSuccess: (user) => {
      queryClient.setQueryData(sessionQueryKey, user);
    },
  });
}

/**
 * Forgets the session on this device. The API has no logout endpoint: a JWT stays valid
 * until it expires, so the app drops it.
 */
export async function endSession(queryClient: QueryClient) {
  // A session check still in flight would store its renewed token and sign the person back in.
  await queryClient.cancelQueries({ queryKey: sessionQueryKey });
  tokenStore.clear();
  queryClient.setQueryData(sessionQueryKey, null);
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => endSession(queryClient);
}
