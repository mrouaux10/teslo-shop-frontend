import { request } from './client';
import { checkStatusSchema, loginResponseSchema, type SessionUser } from './schemas';

export interface Credentials {
  email: string;
  password: string;
}

/** Returns the session token. */
export async function login(credentials: Credentials): Promise<string> {
  const { token } = await request('/auth/login', loginResponseSchema, {
    method: 'POST',
    body: credentials,
  });
  return token;
}

/** Who owns the stored token, plus a renewed token. A 401 means the token expired. */
export async function checkStatus(
  signal?: AbortSignal,
): Promise<{ user: SessionUser; token: string }> {
  const { token, ...user } = await request('/auth/check-status', checkStatusSchema, {
    auth: true,
    reportUnauthorized: false,
    signal,
  });
  return { user, token };
}
