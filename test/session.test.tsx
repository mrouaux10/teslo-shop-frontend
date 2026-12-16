// Entrar, mantener la sesión y cerrarla. El token es lo único que sobrevive a una recarga,
// por eso casi todo se chequea en lo que quedó guardado.
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { apiRequest } from '../src/api/client';
import { TOKEN_STORAGE_KEY, tokenStore } from '../src/auth/token';
import { fakeCatalog, json, mockApi, nestError } from './helpers/api';
import { adminUser, demoUser, makeProduct } from './helpers/fixtures';
import { renderApp } from './helpers/render';

const header = () => within(screen.getByRole('banner'));

// Todas las páginas muestran o precargan el catálogo
const catalog = { 'GET /products': fakeCatalog([makeProduct()]) };

describe('la página de login', () => {
  it('completa solo el email de la demo y lleva el foco a la clave', async () => {
    mockApi(catalog);
    const { user } = renderApp({ route: '/login' });

    await user.click(screen.getByRole('button', { name: 'Try the demo' }));

    expect(screen.getByLabelText('Email')).toHaveValue('demo@google.com');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveFocus();
    expect(screen.getByText(/type the password that came with the link/i)).toBeInTheDocument();
  });

  it('valida los campos antes de llamar a la API', async () => {
    const { requests } = mockApi(catalog);
    const { user } = renderApp({ route: '/login' });

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(requests.filter((request) => request.path.startsWith('/auth'))).toHaveLength(0);
  });

  it('entra, lee el rol de check-status y guarda el token renovado', async () => {
    const { requests } = mockApi({
      ...catalog,
      'POST /auth/login': () =>
        json({ id: demoUser.id, email: demoUser.email, token: 'login-token' }),
      'GET /auth/check-status': () => json({ ...demoUser, token: 'renewed-token' }),
    });
    const { user } = renderApp({ route: '/login' });

    await user.type(screen.getByLabelText('Email'), 'demo@google.com');
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await header().findByText('Demo User')).toBeInTheDocument();
    expect(header().getByText('User')).toBeInTheDocument();
    const loginRequest = requests.find((request) => request.path === '/auth/login');
    const statusRequest = requests.find((request) => request.path === '/auth/check-status');
    expect(loginRequest?.body).toEqual({ email: 'demo@google.com', password: 'Secret123' });
    expect(statusRequest?.headers.get('Authorization')).toBe('Bearer login-token');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('renewed-token');
    expect(screen.getByText('Welcome, Demo User.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'All products' })).toBeInTheDocument();
  });

  it.each([400, 401])('muestra un solo mensaje para una clave incorrecta (%i)', async (status) => {
    mockApi({
      ...catalog,
      'POST /auth/login': () => nestError(status, 'Credentials are not valid'),
    });
    const { user } = renderApp({ route: '/login' });

    await user.type(screen.getByLabelText('Email'), 'demo@google.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
    expect(tokenStore.get()).toBeNull();
  });
});

describe('la sesión', () => {
  it('renueva la sesión guardada al abrir la app', async () => {
    tokenStore.set('old-token');
    const { requests } = mockApi({
      ...catalog,
      'GET /auth/check-status': () => json({ ...adminUser, token: 'new-token' }),
    });

    renderApp();

    expect(await header().findByText('Test One')).toBeInTheDocument();
    expect(header().getByText('Admin')).toBeInTheDocument();
    const statusRequest = requests.find((request) => request.path === '/auth/check-status');
    expect(statusRequest?.headers.get('Authorization')).toBe('Bearer old-token');
    expect(tokenStore.get()).toBe('new-token');
  });

  it('una sesión vencida termina con un aviso, no con un error', async () => {
    tokenStore.set('expired-token');
    mockApi({ ...catalog, 'GET /auth/check-status': () => nestError(401, 'Unauthorized') });

    renderApp();

    expect(await header().findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
    expect(screen.getByText('Your session has expired. Please sign in again.')).toBeInTheDocument();
  });

  it('cierra la sesión si un pedido con token recibe un 401', async () => {
    mockApi({ ...catalog, 'POST /products': () => nestError(401, 'Unauthorized') });
    renderApp({ user: demoUser });
    expect(header().getByText('Demo User')).toBeInTheDocument();

    await expect(
      apiRequest('/products', { method: 'POST', body: {}, auth: true }),
    ).rejects.toMatchObject({ status: 401 });

    expect(await header().findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
  });

  it('cierra la sesión cuando se pide', async () => {
    mockApi(catalog);
    const { user } = renderApp({ user: demoUser });

    await user.click(header().getByRole('button', { name: 'Sign out' }));

    expect(await header().findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
    await waitFor(() => expect(screen.getByText('You signed out.')).toBeInTheDocument());
  });
});
