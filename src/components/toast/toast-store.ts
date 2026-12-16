// Los toasts viven en un módulo y no en un contexto para que el código que está fuera
// de React (el chequeo de sesión, el manejo del 401) también pueda mostrarlos.

export type ToastTone = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

const DURATION_MS = 6_000;

let toasts: readonly Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export function showToast(message: string, tone: ToastTone = 'info') {
  // Si dos pedidos fallan con el mismo 401 a la vez, el aviso sale una sola vez
  if (toasts.some((toast) => toast.message === message)) return;
  const toast = { id: nextId++, message, tone };
  toasts = [...toasts, toast];
  notify();
  setTimeout(() => dismissToast(toast.id), DURATION_MS);
}

export function dismissToast(id: number) {
  const remaining = toasts.filter((toast) => toast.id !== id);
  if (remaining.length === toasts.length) return;
  toasts = remaining;
  notify();
}

export function clearToasts() {
  toasts = [];
  notify();
}

export function getToasts(): readonly Toast[] {
  return toasts;
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
