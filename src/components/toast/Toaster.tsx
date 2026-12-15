import { useSyncExternalStore } from 'react';

import { cx } from '../../lib/cx';
import styles from './Toaster.module.css';
import { dismissToast, getToasts, subscribeToToasts } from './toast-store';

export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts);

  // The live region is always in the page: screen readers only announce changes inside
  // a region that already existed.
  return (
    <div className={styles.region} aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={cx(styles.toast, styles[toast.tone])}>
          <p className={styles.message}>{toast.message}</p>
          <button
            type="button"
            className={styles.close}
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
