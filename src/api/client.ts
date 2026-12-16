import { z } from 'zod';

import { tokenStore } from '../auth/token';
import { requestFinished, requestStarted } from './activity';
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
  // Un objeto que se manda como JSON, o un FormData para subir archivos
  body?: unknown;
  // Manda el token de la sesión
  auth?: boolean;
  // Para que TanStack Query cancele un pedido que ya nadie espera
  signal?: AbortSignal;
}

// Qué hacer cuando la API rechaza el token. Lo registra App al arrancar.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

// El error de Nest: { statusCode, message, error }, donde message puede ser una lista
const nestErrorSchema = z.object({ message: z.union([z.string(), z.array(z.string())]) });

function serverMessages(body: unknown) {
  const parsed = nestErrorSchema.safeParse(body);
  if (!parsed.success) return [];
  return Array.isArray(parsed.data.message) ? parsed.data.message : [parsed.data.message];
}

async function readBody(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export async function apiRequest(
  path: string,
  { method = 'GET', body, auth = false, signal }: RequestOptions = {},
) {
  const headers = new Headers({ Accept: 'application/json' });
  const token = auth ? tokenStore.get() : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    // Sin Content-Type: el navegador lo arma con el separador del multipart
    payload = body;
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  requestStarted();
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
      // Lo canceló quien lo pidió: no es un error para mostrar
      if (signal?.aborted) throw error;
      if (timeout.aborted) throw new ApiError('timeout', TIMEOUT_ERROR_MESSAGE);
      // fetch solo dice "Failed to fetch": sin conexión, DNS o CORS
      throw new ApiError('network', NETWORK_ERROR_MESSAGE);
    }

    const data = await readBody(response);
    if (!response.ok) {
      const details = serverMessages(data);
      // El chequeo de sesión maneja su propio 401
      if (response.status === 401 && token && path !== '/auth/check-status') onUnauthorized?.();
      const message = httpErrorMessage(response.status, details);
      throw new ApiError('http', message, response.status, details);
    }
    return { data, headers: response.headers };
  } finally {
    requestFinished();
  }
}

// Valida la respuesta apenas llega: si la API cambia, falla acá con un mensaje claro
// y no como un undefined en algún componente
export function parseResponse<T>(schema: z.ZodType<T>, data: unknown, path: string) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  if (import.meta.env.DEV) {
    console.error(`Respuesta inesperada de ${path}\n${z.prettifyError(result.error)}`);
  }
  throw new ApiError('contract', CONTRACT_ERROR_MESSAGE);
}

export async function request<T>(path: string, schema: z.ZodType<T>, options?: RequestOptions) {
  const { data } = await apiRequest(path, options);
  return parseResponse(schema, data, path);
}
