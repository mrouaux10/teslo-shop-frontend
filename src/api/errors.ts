export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'contract';

/**
 * Every failed request ends up as one of these, so screens can branch on `status`
 * (401, 403, 404, 413...) and show `message` as is: it is written for the person using the app.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** HTTP status, or 0 when no response arrived. A dropped connection must never look like a 401. */
  readonly status: number;
  /** What the server said. Nest sends one message or a list of validation messages. */
  readonly details: string[];

  constructor({
    kind,
    message,
    status = 0,
    details = [],
  }: {
    kind: ApiErrorKind;
    message: string;
    status?: number;
    details?: string[];
  }) {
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

export function httpErrorMessage(status: number, details: string[]): string {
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
  // A 400 comes with the server's own explanation, usually validation messages.
  return details.length > 0 ? details.join('. ') : `The request failed (error ${status}).`;
}

/** Worth retrying: the connection dropped or the server failed. A 4xx will fail the same way again. */
export function isRetryable(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  return error.kind === 'network' || (error.kind === 'http' && error.status >= 500);
}
