import type { ReactNode } from 'react';

import styles from './PageState.module.css';
import { Spinner } from './ui/Spinner';

/** A whole page waiting for data. */
export function PageLoader({ label }: { label: string }) {
  return (
    <div className={styles.state} role="status">
      <Spinner size="lg" />
      <p className={styles.text}>{label}</p>
    </div>
  );
}

/** A whole page with nothing to show: not found, no permission, an error. */
export function PageMessage({
  title,
  children,
  actions,
}: {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.state}>
      <h1 className={styles.title}>{title}</h1>
      {children && <div className={styles.text}>{children}</div>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
