import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

import { clearToasts } from '../src/components/toast/toast-store';

// jsdom no tiene layout, así que no implementa el scroll
window.scrollTo = () => {};

// Tampoco implementa showModal ni close del <dialog>
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

// Ni URLs locales para ver un archivo antes de subirlo
URL.createObjectURL = () => 'blob:preview';
URL.revokeObjectURL = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  clearToasts();
});
