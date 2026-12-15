/**
 * The catalog: the filter and the page live in the URL, and the grid never pretends to be
 * empty when it failed to load.
 */
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { pageItems } from '../src/products/catalog-url';
import { fakeCatalog, json, mockApi, nestError } from './helpers/api';
import { makeProduct } from './helpers/fixtures';
import { renderApp } from './helpers/render';

const products = Array.from({ length: 30 }, (_, index) =>
  makeProduct({ gender: index < 20 ? 'men' : 'women' }),
);

const cards = () => screen.getAllByRole('article');
const pagination = () => within(screen.getByRole('navigation', { name: 'Pagination' }));
const filter = () => within(screen.getByRole('navigation', { name: 'Filter by gender' }));

describe('catalog', () => {
  it('shows the first page and how many products there are', async () => {
    mockApi({ 'GET /products': fakeCatalog(products) });
    renderApp();

    expect(await screen.findAllByRole('article')).toHaveLength(12);
    expect(screen.getByRole('heading', { level: 1, name: 'All products' })).toBeInTheDocument();
    expect(screen.getByText('30 products · Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Product 1\b/ })).toHaveAttribute(
      'href',
      `/products/${products[0]?.slug}`,
    );
  });

  it('filters by gender and starts over at the first page', async () => {
    const { requests } = mockApi({ 'GET /products': fakeCatalog(products) });
    const { user } = renderApp({ route: '/?page=2' });
    await screen.findAllByRole('article');

    await user.click(filter().getByRole('link', { name: 'Women' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Women' })).toBeInTheDocument();
    expect(await screen.findByText('10 products')).toBeInTheDocument();
    expect(filter().getByRole('link', { name: 'Women' })).toHaveAttribute('aria-current', 'page');
    const last = requests.at(-1)?.url.searchParams;
    expect(last?.get('gender')).toBe('women');
    expect(last?.get('offset')).toBe('0');
  });

  it('moves between pages', async () => {
    const { requests } = mockApi({ 'GET /products': fakeCatalog(products) });
    const { user } = renderApp();
    await screen.findAllByRole('article');

    await user.click(pagination().getByRole('link', { name: 'Next →' }));
    expect(await screen.findByText('30 products · Page 2 of 3')).toBeInTheDocument();
    expect(pagination().getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(pagination().getByRole('link', { name: 'Page 3' }));
    expect(await screen.findByText('30 products · Page 3 of 3')).toBeInTheDocument();
    expect(cards()).toHaveLength(6);
    expect(pagination().queryByRole('link', { name: 'Next →' })).not.toBeInTheDocument();
    expect(requests.map((request) => request.url.searchParams.get('offset'))).toContain('24');
  });

  it('reads the filter and the page from the address', async () => {
    const { requests } = mockApi({ 'GET /products': fakeCatalog(products) });
    renderApp({ route: '/?gender=men&page=2' });

    expect(await screen.findAllByRole('article')).toHaveLength(8);
    const params = requests[0]?.url.searchParams;
    expect(params?.get('gender')).toBe('men');
    expect(params?.get('offset')).toBe('12');
  });

  it('ignores a filter or a page that make no sense', async () => {
    const { requests } = mockApi({ 'GET /products': fakeCatalog(products) });
    renderApp({ route: '/?gender=aliens&page=-1' });

    await screen.findAllByRole('article');
    const params = requests[0]?.url.searchParams;
    expect(params?.has('gender')).toBe(false);
    expect(params?.get('offset')).toBe('0');
  });

  it('still pages when the API does not send the total', async () => {
    mockApi({ 'GET /products': fakeCatalog(products, { withTotal: false }) });
    const { user } = renderApp();
    await screen.findAllByRole('article');

    expect(pagination().getByText('Page 1')).toBeInTheDocument();
    await user.click(pagination().getByRole('link', { name: 'Next →' }));

    expect(await pagination().findByText('Page 2')).toBeInTheDocument();
  });

  it('says so when there are no products', async () => {
    mockApi({ 'GET /products': () => json([], { headers: { 'X-Total-Count': '0' } }) });
    renderApp();

    expect(await screen.findByText('No products here yet.')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('explains a failed load and offers to try again', async () => {
    let calls = 0;
    mockApi({
      'GET /products': (request) => {
        calls += 1;
        return calls === 1
          ? nestError(500, 'Internal server error')
          : fakeCatalog(products)(request);
      },
    });
    const { user } = renderApp();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("We couldn't load the products.");
    expect(alert).toHaveTextContent('The server had a problem (error 500).');

    await user.click(within(alert).getByRole('button', { name: 'Try again' }));

    expect(await screen.findAllByRole('article')).toHaveLength(12);
  });
});

describe('pageItems', () => {
  it('lists every page when there are few', () => {
    expect(pageItems(2, 3)).toEqual([1, 2, 3]);
  });

  it('keeps the first, the last and the neighbours of the current page', () => {
    expect(pageItems(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
    expect(pageItems(1, 10)).toEqual([1, 2, 'gap', 10]);
  });
});
