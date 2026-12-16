// El cliente de la API: toda falla termina en un ApiError que la pantalla puede mostrar tal cual
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { getWaitingSince } from '../src/api/activity';
import { apiRequest, request, setUnauthorizedHandler } from '../src/api/client';
import { NETWORK_ERROR_MESSAGE, TIMEOUT_ERROR_MESSAGE } from '../src/api/errors';
import { tokenStore } from '../src/auth/token';
import { deferred, json, mockApi, nestError } from './helpers/api';

afterEach(() => setUnauthorizedHandler(null));

describe('apiRequest', () => {
  it('una conexión caída da status 0, nunca un 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiRequest('/products')).rejects.toMatchObject({
      kind: 'network',
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
    });
  });

  it('avisa que el servidor tardó demasiado cuando se cumple el timeout', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort());
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('aborted', 'AbortError')));

    await expect(apiRequest('/products')).rejects.toMatchObject({
      kind: 'timeout',
      message: TIMEOUT_ERROR_MESSAGE,
    });
  });

  it('conserva los mensajes de validación que Nest manda con un 400', async () => {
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
  ])('explica un %i con palabras simples', async (status, message) => {
    mockApi({ 'GET /products': () => nestError(status, 'Internal detail') });

    await expect(apiRequest('/products')).rejects.toMatchObject({ status, message });
  });

  it('manda el token solo en los pedidos autenticados', async () => {
    tokenStore.set('token-123');
    const { requests } = mockApi({ 'GET /products': () => json([]) });

    await apiRequest('/products');
    await apiRequest('/products', { auth: true });

    expect(requests[0]?.headers.get('Authorization')).toBeNull();
    expect(requests[1]?.headers.get('Authorization')).toBe('Bearer token-123');
  });

  it('un 401 en un pedido con token avisa que se terminó la sesión', async () => {
    tokenStore.set('expired-token');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'POST /products': () => nestError(401, 'Unauthorized') });

    await expect(
      apiRequest('/products', { method: 'POST', body: {}, auth: true }),
    ).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('un 401 sin token, como una clave incorrecta, no cierra la sesión', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'POST /auth/login': () => nestError(401, 'Credentials are not valid') });

    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('el 401 del chequeo de sesión lo maneja el chequeo de sesión', async () => {
    tokenStore.set('expired-token');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockApi({ 'GET /auth/check-status': () => nestError(401, 'Unauthorized') });

    await expect(apiRequest('/auth/check-status', { auth: true })).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('cuenta el pedido como pendiente hasta que llega la respuesta', async () => {
    const response = deferred();
    mockApi({ 'GET /products': () => response.promise });

    const pending = apiRequest('/products');
    expect(getWaitingSince()).not.toBeNull();

    response.resolve(json([]));
    await pending;
    expect(getWaitingSince()).toBeNull();
  });
});

describe('request', () => {
  it('rechaza una respuesta que no tiene la forma esperada', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockApi({ 'GET /products': () => json({ unexpected: true }) });

    await expect(request('/products', z.array(z.object({ id: z.string() })))).rejects.toMatchObject(
      { kind: 'contract' },
    );
    expect(consoleError).toHaveBeenCalled();
  });
});
