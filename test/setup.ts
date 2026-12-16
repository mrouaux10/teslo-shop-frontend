import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

import { clearToasts } from '../src/components/toast/toast-store';

// jsdom no tiene layout, así que no implementa el scroll
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  clearToasts();
});
