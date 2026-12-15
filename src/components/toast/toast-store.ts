/**
 * Short notices ("Product created", "Your session has expired"). A module-level store, so
 * code outside React (the session check, the API client's 401 handler) can raise them too.
 */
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
  // Two requests failing with the same 401 at once should say it once.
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

export function subscribeToToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
