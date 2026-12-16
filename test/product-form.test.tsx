// Crear y editar productos: el formulario valida como la API, sube cada imagen apenas se
// elige y al editar manda solo lo que cambió
import { screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { deferred, fakeCatalog, json, mockApi, nestError } from './helpers/api';
import { adminUser, demoUser, makeProduct } from './helpers/fixtures';
import { renderApp } from './helpers/render';

function imageFile(name: string, bytes = 1024) {
  return new File([new Uint8Array(bytes)], name, { type: 'image/png' });
}

async function fillRequiredFields(user: UserEvent) {
  await user.type(await screen.findByLabelText('Title'), 'Teslo Cap');
  await user.type(screen.getByLabelText('Price (USD)'), '25');
  await user.type(screen.getByLabelText('Stock'), '8');
  await user.click(screen.getByRole('radio', { name: 'Unisex' }));
  await user.click(screen.getByRole('checkbox', { name: 'M' }));
}

describe('crear un producto', () => {
  it('sin sesión manda al login', async () => {
    mockApi({ 'GET /products': fakeCatalog([]) });
    renderApp({ route: '/products/new' });

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument();
  });

  it('valida antes de mandar y lleva el foco al primer error', async () => {
    const { requests } = mockApi({});
    const { user } = renderApp({ route: '/products/new', user: demoUser });

    await user.click(await screen.findByRole('button', { name: 'Create product' }));

    expect(screen.getByLabelText('Title')).toHaveFocus();
    expect(screen.getByLabelText('Title')).toHaveAccessibleDescription('Enter a title.');
    expect(screen.getByText('Enter a price.')).toBeInTheDocument();
    expect(screen.getByText('Enter the stock.')).toBeInTheDocument();
    expect(screen.getByText('Choose a gender.')).toBeInTheDocument();
    expect(screen.getByText('Choose at least one size.')).toBeInTheDocument();
    expect(requests).toHaveLength(0);
  });

  it('sube la imagen, crea el producto y muestra su página', async () => {
    const cap = makeProduct({ title: 'Teslo Cap', slug: 'teslo_cap', images: ['cap.png'] });
    const { requests } = mockApi({
      'POST /files/product': () =>
        json({ secureUrl: 'https://api.example.com/api/files/product/cap.png' }),
      'POST /products': () => json({ id: cap.id, slug: cap.slug }, { status: 201 }),
      'GET /products/:slug': () => json(cap),
    });
    const { user } = renderApp({ route: '/products/new', user: demoUser });

    await fillRequiredFields(user);
    // Los talles quedan en el orden de la lista, no en el que se marcaron
    await user.click(screen.getByRole('checkbox', { name: 'S' }));
    await user.type(screen.getByLabelText(/Tags/), 'Cap, summer, cap');
    await user.upload(screen.getByLabelText(/Add images/), imageFile('cap.png'));
    const submit = screen.getByRole('button', { name: 'Create product' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    expect(await screen.findByRole('heading', { level: 1, name: 'Teslo Cap' })).toBeInTheDocument();
    expect(screen.getByText('“Teslo Cap” was created.')).toBeInTheDocument();
    expect(requests.find((request) => request.path === '/files/product')?.body).toBeInstanceOf(
      FormData,
    );
    const created = requests.find(
      (request) => request.method === 'POST' && request.path === '/products',
    );
    expect(created?.headers.get('Authorization')).toBe('Bearer session-token');
    expect(created?.body).toEqual({
      title: 'Teslo Cap',
      slug: 'teslo_cap',
      price: 25,
      stock: 8,
      description: '',
      gender: 'unisex',
      sizes: ['S', 'M'],
      tags: ['cap', 'summer'],
      images: ['cap.png'],
    });
  });

  it('no sube una imagen de más de 2 MB', async () => {
    const { requests } = mockApi({});
    const { user } = renderApp({ route: '/products/new', user: demoUser });

    await user.upload(
      await screen.findByLabelText(/Add images/),
      imageFile('huge.png', 2 * 1024 * 1024 + 1),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('The image is larger than 2 MB.');
    expect(requests).toHaveLength(0);
  });

  it('si la API rechaza la imagen, lo dice sobre esa imagen', async () => {
    mockApi({ 'POST /files/product': () => nestError(413, 'File too large') });
    const { user } = renderApp({ route: '/products/new', user: demoUser });

    await user.upload(await screen.findByLabelText(/Add images/), imageFile('photo.png'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The image is too large. The limit is 2 MB.',
    );
    await user.click(screen.getByRole('button', { name: 'Remove image 1' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('si el título ya existe, lo marca en el campo', async () => {
    mockApi({
      'POST /products': () => nestError(400, 'Key (title)=(Teslo Cap) already exists.'),
    });
    const { user } = renderApp({ route: '/products/new', user: demoUser });

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: 'Create product' }));

    expect(await screen.findByText('Another product already uses this title.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Check the fields marked in red.');
  });
});

describe('editar un producto', () => {
  const hoodie = makeProduct({
    title: 'Chill Hoodie',
    slug: 'chill_hoodie',
    price: 75,
    sizes: ['S', 'M'],
    images: ['front.jpg'],
  });

  it('otra cuenta no lo puede editar', async () => {
    mockApi({ 'GET /products/:slug': () => json(hoodie) });
    renderApp({ route: '/products/chill_hoodie/edit', user: demoUser });

    expect(
      await screen.findByRole('heading', { name: "You can't edit this product" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the product' })).toHaveAttribute(
      'href',
      '/products/chill_hoodie',
    );
  });

  it('quien lo creó lo puede editar aunque no sea admin', async () => {
    mockApi({ 'GET /products/:slug': () => json({ ...hoodie, userId: demoUser.id }) });
    renderApp({ route: '/products/chill_hoodie/edit', user: demoUser });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Edit product' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Chill Hoodie');
  });

  it('se abre desde el detalle con los datos del producto', async () => {
    mockApi({ 'GET /products/:slug': () => json(hoodie) });
    const { user } = renderApp({ route: '/products/chill_hoodie', user: adminUser });

    await user.click(await screen.findByRole('link', { name: 'Edit' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Edit product' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Chill Hoodie');
    expect(screen.getByLabelText('Price (USD)')).toHaveValue(75);
    expect(screen.getByRole('radio', { name: 'Men' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'M' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'L' })).not.toBeChecked();
  });

  it('manda solo lo que cambió y muestra el producto actualizado', async () => {
    // Después de guardar, el detalle no espera otro GET: usa lo que devolvió el PATCH
    let saved = false;
    const { requests } = mockApi({
      'GET /products/:slug': () => (saved ? deferred().promise : json(hoodie)),
      'PATCH /products/:id': () => {
        saved = true;
        return json({ ...hoodie, price: 80, sizes: ['S', 'M', 'L'], images: [] });
      },
    });
    const { user } = renderApp({ route: '/products/chill_hoodie/edit', user: adminUser });

    const price = await screen.findByLabelText('Price (USD)');
    await user.clear(price);
    await user.type(price, '80');
    await user.click(screen.getByRole('checkbox', { name: 'L' }));
    await user.click(screen.getByRole('button', { name: 'Remove image 1' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Chill Hoodie' }),
    ).toBeInTheDocument();
    expect(screen.getByText('$80')).toBeInTheDocument();
    expect(screen.getByText('Changes saved.')).toBeInTheDocument();
    const patch = requests.find((request) => request.method === 'PATCH');
    expect(patch?.path).toBe(`/products/${hoodie.id}`);
    expect(patch?.body).toEqual({ price: 80, sizes: ['S', 'M', 'L'], images: [] });
  });
});
