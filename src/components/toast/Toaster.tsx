import { useSyncExternalStore } from 'react';

import { dismissToast, getToasts, subscribeToToasts } from './toast-store';

export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts);

  // La región aria-live está siempre: el lector de pantalla solo anuncia cambios
  // dentro de una región que ya existía
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <p className="toast__message">{toast.message}</p>
          <button
            type="button"
            className="toast__close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
