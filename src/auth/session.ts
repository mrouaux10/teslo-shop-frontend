import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { checkStatus, login, type Credentials } from '../api/auth';
import { ApiError } from '../api/errors';
import type { Product, SessionUser } from '../api/schemas';
import { showToast } from '../components/toast/toast-store';
import { tokenStore } from './token';

export const sessionQueryKey = ['session'];

export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';

async function fetchSession({ signal }: { signal: AbortSignal }): Promise<SessionUser | null> {
  if (!tokenStore.get()) return null;
  try {
    const { user, token } = await checkStatus(signal);
    tokenStore.set(token);
    return user;
  } catch (error) {
    // Un 401 es un token vencido: la sesión termina y listo
    if (error instanceof ApiError && error.status === 401) {
      tokenStore.clear();
      showToast(SESSION_EXPIRED_MESSAGE);
      return null;
    }
    throw error;
  }
}

// El token dura 2 horas y check-status devuelve uno nuevo. Preguntar cada 30 minutos,
// y al volver a la pestaña, mantiene la sesión viva mientras la app está abierta.
export function useSession() {
  const query = useQuery({
    queryKey: sessionQueryKey,
    queryFn: fetchSession,
    staleTime: 5 * 60_000,
    refetchInterval: 30 * 60_000,
    refetchOnWindowFocus: true,
  });
  return {
    user: query.data ?? null,
    status: query.status,
    error: query.error,
    retry: query.refetch,
  };
}

export const isAdmin = (user: SessionUser | null) => !!user?.roles.includes('admin');

// Quien creó el producto o un admin pueden editarlo y borrarlo (la API valida lo mismo)
export const canEditProduct = (user: SessionUser | null, product: Product) =>
  isAdmin(user) || (user !== null && product.userId === user.id);

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      tokenStore.set(await login(credentials));
      // El login no devuelve nombre ni roles; check-status sí, y además un token nuevo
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

// La API no tiene logout: el JWT sirve hasta que vence, así que la app lo olvida
export async function endSession(queryClient: QueryClient) {
  // Si hay un chequeo de sesión en camino, guardaría el token nuevo y volvería a entrar
  await queryClient.cancelQueries({ queryKey: sessionQueryKey });
  tokenStore.clear();
  queryClient.setQueryData(sessionQueryKey, null);
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => endSession(queryClient);
}
