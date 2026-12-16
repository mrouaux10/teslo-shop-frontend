export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'contract';

// Todo pedido que falla termina en un ApiError. Las pantallas deciden con `status`
// (401, 403, 404, 413...) y muestran `message` tal cual: ya está escrito para el usuario.
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  // 0 cuando no llegó respuesta, así una conexión caída nunca parece un 401
  readonly status: number;
  // Lo que dijo el servidor: Nest manda un mensaje o una lista de errores de validación
  readonly details: string[];

  constructor(kind: ApiErrorKind, message: string, status = 0, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.details = details;
  }
}

export const NETWORK_ERROR_MESSAGE =
  "We couldn't reach the server. Check your connection and try again.";
export const TIMEOUT_ERROR_MESSAGE = 'The server is taking too long to respond. Try again later.';
export const CONTRACT_ERROR_MESSAGE = 'The server sent a response this app does not understand.';

export function httpErrorMessage(status: number, details: string[]) {
  switch (status) {
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return "You don't have permission to do that.";
    case 404:
      return "We couldn't find what you were looking for.";
    case 413:
      return 'The image is too large. The limit is 2 MB.';
  }
  if (status >= 500) return `The server had a problem (error ${status}). Try again in a moment.`;
  // Un 400 trae la explicación del servidor, casi siempre errores de validación
  return details.length > 0 ? details.join('. ') : `The request failed (error ${status}).`;
}

// Vale la pena reintentar si se cortó la conexión o falló el servidor.
// Un 4xx va a fallar igual la próxima vez.
export function isRetryable(error: unknown) {
  if (!(error instanceof ApiError)) return false;
  return error.kind === 'network' || (error.kind === 'http' && error.status >= 500);
}
