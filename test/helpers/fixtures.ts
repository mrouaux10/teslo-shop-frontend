import type { Product, SessionUser } from '../../src/api/schemas';

let sequence = 0;

export function makeProduct(overrides: Partial<Product> = {}): Product {
  sequence += 1;
  return {
    id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
    title: `Product ${sequence}`,
    price: 35,
    description: 'A comfortable tee.',
    slug: `product_${sequence}`,
    stock: 10,
    sizes: ['S', 'M', 'L'],
    gender: 'men',
    tags: ['shirt'],
    images: [`${sequence}_front.jpg`, `${sequence}_back.jpg`],
    ...overrides,
  };
}

export const demoUser: SessionUser = {
  id: 'user-demo',
  email: 'demo@google.com',
  fullName: 'Demo User',
  isActive: true,
  roles: ['user'],
};

export const adminUser: SessionUser = {
  id: 'user-admin',
  email: 'test1@google.com',
  fullName: 'Test One',
  isActive: true,
  roles: ['admin'],
};
