import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

import { clearToasts } from '../src/components/toast/toast-store';

// jsdom has no layout, so it does not implement scrolling.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  clearToasts();
});
