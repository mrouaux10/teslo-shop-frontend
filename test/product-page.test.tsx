// El detalle de producto: la galería se maneja con mouse, teclado y miniaturas, y borrar
// es para quien lo creó o un admin, y siempre pide confirmación
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { deferred, fakeCatalog, json, mockApi, nestError } from './helpers/api';
import { adminUser, demoUser, makeProduct } from './helpers/fixtures';
import { renderApp } from './helpers/render';

const hoodie = makeProduct({
  title: 'Chill Pullover Hoodie',
  slug: 'chill_pullover_hoodie',
  price: 75,
  gender: 'men',
  sizes: ['S', 'M', 'L'],
  tags: ['hoodie', 'winter'],
  description: 'A soft hoodie for cold days.',
  images: ['front.jpg', 'back.jpg', 'side.jpg'],
});

const mainImage = () => screen.getByRole('img', { name: /Chill Pullover Hoodie, image/ });

describe('el detalle de producto', () => {
  it('muestra el precio, el stock, los talles, la descripción y las etiquetas', async () => {
    mockApi({ 'GET /products/:slug': () => json(hoodie) });
    renderApp({ route: '/products/chill_pullover_hoodie' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Chill Pullover Hoodie' }),
    ).toBeInTheDocument();
    expect(screen.getByText('$75')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText('A soft hoodie for cold days.')).toBeInTheDocument();
    const sizes = screen.getByRole('heading', { name: 'Sizes' }).nextElementSibling as HTMLElement;
    expect(
      within(sizes)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['S', 'M', 'L']);
    expect(screen.getByText('winter')).toBeInTheDocument();
    const breadcrumb = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(breadcrumb.getByRole('link', { name: 'Men' })).toHaveAttribute('href', '/?gender=men');
    expect(document.title).toBe('Chill Pullover Hoodie · Teslo Shop');
  });

  it.each([
    [0, 'Sold out'],
    [3, 'Only 3 left'],
  ])('con stock %i dice "%s"', async (stock, label) => {
    mockApi({ 'GET /products/:slug': () => json({ ...hoodie, stock }) });
    renderApp({ route: '/products/chill_pullover_hoodie' });

    expect(await screen.findByText(label)).toBeInTheDocument();
  });

  it('recorre las imágenes con los botones, el teclado y las miniaturas', async () => {
    mockApi({ 'GET /products/:slug': () => json(hoodie) });
    const { user } = renderApp({ route: '/products/chill_pullover_hoodie' });
    await screen.findByRole('heading', { level: 1 });

    expect(mainImage()).toHaveAccessibleName('Chill Pullover Hoodie, image 1 of 3');

    await user.click(screen.getByRole('button', { name: 'Next image' }));
    expect(mainImage()).toHaveAccessibleName('Chill Pullover Hoodie, image 2 of 3');
    expect(mainImage()).toHaveAttribute('src', expect.stringContaining('back.jpg'));

    await user.keyboard('{ArrowRight}');
    expect(mainImage()).toHaveAccessibleName('Chill Pullover Hoodie, image 3 of 3');

    // Después de la última vuelve a la primera
    await user.keyboard('{ArrowRight}');
    expect(mainImage()).toHaveAccessibleName('Chill Pullover Hoodie, image 1 of 3');

    await user.click(screen.getByRole('button', { name: 'Show image 3' }));
    expect(mainImage()).toHaveAttribute('src', expect.stringContaining('side.jpg'));
    expect(screen.getByRole('button', { name: 'Show image 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByText('Image 3 of 3')).toBeInTheDocument();
  });

  it('sin imágenes muestra un reemplazo y no ofrece la galería', async () => {
    mockApi({ 'GET /products/:slug': () => json({ ...hoodie, images: [] }) });
    renderApp({ route: '/products/chill_pullover_hoodie' });

    expect(await screen.findByRole('img', { name: 'Chill Pullover Hoodie' })).toHaveTextContent(
      'Image not available',
    );
    expect(screen.queryByRole('button', { name: 'Next image' })).not.toBeInTheDocument();
  });

  it('si el producto vino en el catálogo, aparece sin esperar el detalle', async () => {
    const detail = deferred();
    mockApi({
      'GET /products': fakeCatalog([hoodie]),
      'GET /products/:slug': () => detail.promise,
    });
    const { user } = renderApp();

    await user.click(await screen.findByRole('link', { name: /Chill Pullover Hoodie/ }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Chill Pullover Hoodie' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Loading product…')).not.toBeInTheDocument();
  });

  it('avisa cuando el producto no existe', async () => {
    mockApi({ 'GET /products/:slug': () => nestError(404, 'Product not found') });
    renderApp({ route: '/products/missing' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Product not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toHaveAttribute('href', '/');
  });

  it('explica la falla y deja reintentar', async () => {
    let calls = 0;
    mockApi({
      'GET /products/:slug': () => {
        calls += 1;
        return calls === 1 ? nestError(500, 'Internal server error') : json(hoodie);
      },
    });
    const { user } = renderApp({ route: '/products/chill_pullover_hoodie' });

    expect(
      await screen.findByRole('heading', { name: "We couldn't load this product" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Chill Pullover Hoodie' }),
    ).toBeInTheDocument();
  });
});

describe('borrar un producto', () => {
  const routes = {
    'GET /products': fakeCatalog([hoodie]),
    'GET /products/:slug': () => json(hoodie),
  };

  it.each([
    ['sin sesión', undefined],
    ['con una cuenta que no lo creó', demoUser],
  ])('%s no aparece el botón', async (_, user) => {
    mockApi(routes);
    renderApp({ route: '/products/chill_pullover_hoodie', user });

    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('quien lo creó lo puede editar y borrar aunque no sea admin', async () => {
    mockApi({ 'GET /products/:slug': () => json({ ...hoodie, userId: demoUser.id }) });
    renderApp({ route: '/products/chill_pullover_hoodie', user: demoUser });

    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      '/products/chill_pullover_hoodie/edit',
    );
  });

  it('pregunta antes de borrar, y cancelar no borra nada', async () => {
    const { requests } = mockApi(routes);
    const { user } = renderApp({ route: '/products/chill_pullover_hoodie', user: adminUser });

    await user.click(await screen.findByRole('button', { name: 'Delete' }));

    const dialog = screen.getByRole('alertdialog', { name: 'Delete this product?' });
    expect(dialog).toHaveAccessibleDescription(
      "“Chill Pullover Hoodie” will be removed from the catalog. This can't be undone.",
    );
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(requests.some((request) => request.method === 'DELETE')).toBe(false);
  });

  it('al confirmar borra, avisa y vuelve al catálogo', async () => {
    const { requests } = mockApi({
      ...routes,
      'DELETE /products/:id': () => new Response(null, { status: 200 }),
    });
    const { user } = renderApp({ route: '/products/chill_pullover_hoodie', user: adminUser });

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete product' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'All products' }),
    ).toBeInTheDocument();
    expect(screen.getByText('“Chill Pullover Hoodie” was deleted.')).toBeInTheDocument();
    const deleted = requests.find((request) => request.method === 'DELETE');
    expect(deleted?.path).toBe(`/products/${hoodie.id}`);
    expect(deleted?.headers.get('Authorization')).toBe('Bearer session-token');
  });

  it('si la API lo rechaza, lo explica sin cerrar el diálogo', async () => {
    mockApi({ ...routes, 'DELETE /products/:id': () => nestError(403, 'Forbidden') });
    const { user } = renderApp({ route: '/products/chill_pullover_hoodie', user: adminUser });

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete product' }));

    const dialog = screen.getByRole('alertdialog');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "You don't have permission to do that.",
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Chill Pullover Hoodie' })).toBeVisible();
  });
});
