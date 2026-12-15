import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from '../src/App';

describe('App', () => {
  it('renders the store name', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Teslo Shop' })).toBeInTheDocument();
  });
});
