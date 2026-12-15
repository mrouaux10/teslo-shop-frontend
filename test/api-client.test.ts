/**
 * The API client: every failure becomes an ApiError that a screen can show as is, and
 * branch on by status.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { oldestPendingSince } from '../src/api/activity';
import { apiRequest, request, setUnauthorizedHandler } from '../src/api/client';
import { NETWORK_ERROR_MESSAGE, TIMEOUT_ERROR_MESSAGE } from '../src/api/errors';
import { tokenStore } from '../src/auth/token';
import { deferred, json, mockApi, nestError } from './helpers/api';

afterEach(() => setUnauthorizedHandler(null));

describe('apiRequest', () => {
  it('turns a dropped connection into status 0, never into a 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiRequest('/products')).rejects.toMatchObject({
      kind: 'network',
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
    });
  });

  it('says the server took too long when the timeout fires', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort());
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('aborted', 'AbortError')));

    await expect(apiRequest('/products')).rejects.toMatchObject({
      kind: 'timeout',
      message: TIMEOUT_ERROR_MESSAGE,
    });
  });

  it('keeps the validation messages Nest sends with a 400', async () => {
    mockApi({
      'POST /products': () =>
        nestError(400, ['price must be a positive number', 'title should not be empty']),
    });

    await expect(apiRequest('/products', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 400,
      details: ['price must be a positive number', 'title should not be empty'],
      message: 'price must be a positive number. title should not be empty',
    });
  });

  it.each([
    [403, "You don't have permission to do that."],
    [404, "We couldn't find what you were looking for."],
    [413, 'The image is too large. The limit is 2 MB.'],
    [502, 'The server had a problem (error 502). Try again in a moment.'],
  ])('explains a %i in plain words', async (status, message) => {
    mockApi({ 'GET /products': () => nestError(status, 'Internal detail') });

    await expect(apiRequest('/products')).rejects.toMatchObject({ status, message });
  });

  it('sends the token only on authenticated requests', async () => {
    tokenStore.set('token-123');
    const { requests } = mockApi({ 'GET /products': () => json([]) });

    await apiRequest('/products');
    await apiRequest('/products', { auth: true });

    expect(requests[0]?.headers.get('Authorization')).toBeNull();
    expect(requests[1]?.headers.get('Authorization')).toBe('Bearer token-123');
  });

  it('reports a 401 on an authenticated request as the end of the session', async () => {
    tokenStore.set('expired-token');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'POST /products': () => nestError(401, 'Unauthorized') });

    await expect(
      apiRequest('/products', { method: 'POST', body: {}, auth: true }),
    ).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('does not end the session for a 401 without a token, like a wrong password', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'POST /auth/login': () => nestError(401, 'Credentials are not valid') });

    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('leaves the 401 of the session check to the session check', async () => {
    tokenStore.set('expired-token');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'GET /auth/check-status': () => nestError(401, 'Unauthorized') });

    await expect(
      apiRequest('/auth/check-status', { auth: true, reportUnauthorized: false }),
    ).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('counts the request as pending until it settles', async () => {
    const response = deferred();
    mockApi({ 'GET /products': () => response.promise });

    const pending = apiRequest('/products');
    expect(oldestPendingSince()).not.toBeNull();

    response.resolve(json([]));
    await pending;
    expect(oldestPendingSince()).toBeNull();
  });
});

describe('request', () => {
  it('rejects a body that does not match the expected shape', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockApi({ 'GET /products': () => json({ unexpected: true }) });

    await expect(request('/products', z.array(z.object({ id: z.string() })))).rejects.toMatchObject(
      { kind: 'contract' },
    );
    expect(consoleError).toHaveBeenCalled();
  });
});
