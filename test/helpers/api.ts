import { vi } from 'vitest';

export interface MockRequest {
  method: string;
  /** Path after `/api`, query string included. */
  path: string;
  url: URL;
  headers: Headers;
  /** Parsed JSON, FormData, or undefined. */
  body: unknown;
}

type Responder = (request: MockRequest) => Response | Promise<Response>;

function findResponder(routes: Record<string, Responder>, method: string, pathname: string) {
  const segments = pathname.split('/');
  for (const [key, responder] of Object.entries(routes)) {
    const [routeMethod, pattern = ''] = key.split(' ');
    if (routeMethod !== method) continue;
    const parts = pattern.split('/');
    const matches =
      parts.length === segments.length &&
      parts.every((part, i) => part.startsWith(':') || part === segments[i]);
    if (matches) return responder;
  }
  return null;
}

/**
 * Replaces `fetch` with a table of routes such as `'GET /products/:slug'`. The query string
 * is not part of the key. A request no route answers fails the test.
 */
export function mockApi(routes: Record<string, Responder>) {
  const requests: MockRequest[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const pathname = url.pathname.replace(/^\/api/, '');
    const request: MockRequest = {
      method: init.method ?? 'GET',
      path: pathname + url.search,
      url,
      headers: new Headers(init.headers),
      body: typeof init.body === 'string' ? JSON.parse(init.body) : (init.body ?? undefined),
    };
    requests.push(request);
    const responder = findResponder(routes, request.method, pathname);
    if (!responder) throw new Error(`No mocked route for ${request.method} ${request.path}`);
    return responder(request);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, requests };
}

export function json(
  body: unknown,
  init: { status?: number; headers?: Record<string, string> } = {},
) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
}

/** The error body Nest sends. */
export function nestError(status: number, message: string | string[]) {
  return json({ statusCode: status, message, error: 'Error' }, { status });
}

/** A response that arrives only when the test says so. */
export function deferred() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

/**
 * GET /products the way the API answers it: `limit`, `offset` and `gender` from the query
 * string, the total in X-Total-Count (unless `withTotal` is false, like the API before it).
 */
export function fakeCatalog(
  products: Array<{ gender: string }>,
  { withTotal = true }: { withTotal?: boolean } = {},
) {
  return ({ url }: MockRequest) => {
    const limit = Number(url.searchParams.get('limit') ?? 10);
    const offset = Number(url.searchParams.get('offset') ?? 0);
    const gender = url.searchParams.get('gender');
    const matching = gender ? products.filter((product) => product.gender === gender) : products;
    return json(matching.slice(offset, offset + limit), {
      headers: withTotal ? { 'X-Total-Count': String(matching.length) } : {},
    });
  };
}
