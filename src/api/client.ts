import { z } from 'zod';

import { tokenStore } from '../auth/token';
import { trackRequest } from './activity';
import { API_URL, REQUEST_TIMEOUT_MS } from './config';
import {
  ApiError,
  CONTRACT_ERROR_MESSAGE,
  httpErrorMessage,
  NETWORK_ERROR_MESSAGE,
  TIMEOUT_ERROR_MESSAGE,
} from './errors';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** A JSON-serializable value, or FormData for uploads. */
  body?: unknown;
  /** Send the session token. */
  auth?: boolean;
  /**
   * Whether a 401 means "the session ended" for the whole app. True for authenticated
   * requests, except the session check itself, which handles its own 401.
   */
  reportUnauthorized?: boolean;
  /** Lets TanStack Query cancel a request nobody is waiting for anymore. */
  signal?: AbortSignal;
}

let unauthorizedHandler: (() => void) | null = null;

/** What to do when the API rejects the session token. The app registers it once at startup. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

/** Nest's error body: `{ statusCode, message, error }`, where `message` can also be a list. */
const nestErrorSchema = z.object({ message: z.union([z.string(), z.array(z.string())]) });

function serverMessages(body: unknown): string[] {
  const parsed = nestErrorSchema.safeParse(body);
  if (!parsed.success) return [];
  return Array.isArray(parsed.data.message) ? parsed.data.message : [parsed.data.message];
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Sends a request and returns the parsed body and headers, or throws an ApiError. */
export async function apiRequest(
  path: string,
  { method = 'GET', body, auth = false, reportUnauthorized = auth, signal }: RequestOptions = {},
): Promise<{ data: unknown; headers: Headers }> {
  const headers = new Headers({ Accept: 'application/json' });
  const token = auth ? tokenStore.get() : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    // No Content-Type: the browser writes the multipart boundary itself.
    payload = body;
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const settled = trackRequest();
  try {
    let response: Response;
    try {
      response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: payload,
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
    } catch (error) {
      // Cancelled by the caller: not a failure to show anyone.
      if (signal?.aborted) throw error;
      if (timeout.aborted) throw new ApiError({ kind: 'timeout', message: TIMEOUT_ERROR_MESSAGE });
      // fetch only says "Failed to fetch": no connection, DNS, or a CORS rejection.
      throw new ApiError({ kind: 'network', message: NETWORK_ERROR_MESSAGE });
    }

    const data = await readBody(response);
    if (!response.ok) {
      const details = serverMessages(data);
      if (response.status === 401 && token && reportUnauthorized) unauthorizedHandler?.();
      throw new ApiError({
        kind: 'http',
        status: response.status,
        message: httpErrorMessage(response.status, details),
        details,
      });
    }
    return { data, headers: response.headers };
  } finally {
    settled();
  }
}

/**
 * Checks a response against the shape the app expects. Whatever arrives from the network
 * is validated here, at the edge, so a change in the API fails loudly in one place
 * instead of as `undefined` somewhere in a component.
 */
export function parseResponse<T>(schema: z.ZodType<T>, data: unknown, path: string): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  if (import.meta.env.DEV) {
    console.error(`Unexpected response from ${path}\n${z.prettifyError(result.error)}`);
  }
  throw new ApiError({ kind: 'contract', message: CONTRACT_ERROR_MESSAGE });
}

/** A request whose body must match `schema`. */
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options?: RequestOptions,
): Promise<T> {
  const { data } = await apiRequest(path, options);
  return parseResponse(schema, data, path);
}
