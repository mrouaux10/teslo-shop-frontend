import { request } from './client';
import { checkStatusSchema, loginResponseSchema } from './schemas';

export interface Credentials {
  email: string;
  password: string;
}

export async function login(credentials: Credentials) {
  const { token } = await request('/auth/login', loginResponseSchema, {
    method: 'POST',
    body: credentials,
  });
  return token;
}

// Devuelve el dueño del token guardado y un token nuevo. Un 401 quiere decir que venció.
export async function checkStatus(signal?: AbortSignal) {
  const { token, ...user } = await request('/auth/check-status', checkStatusSchema, {
    auth: true,
    signal,
  });
  return { user, token };
}
