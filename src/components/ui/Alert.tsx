import type { ReactNode } from 'react';

import { cx } from '../../lib/cx';
import styles from './Alert.module.css';

interface AlertProps {
  tone?: 'error' | 'warning' | 'info' | 'success';
  title?: string;
  children?: ReactNode;
  /** A button or link next to the message, like "Try again". */
  action?: ReactNode;
  className?: string;
}

export function Alert({ tone = 'error', title, children, action, className }: AlertProps) {
  return (
    <div
      className={cx(styles.alert, styles[tone], className)}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <div className={styles.body}>
        {title && <p className={styles.title}>{title}</p>}
        {children && <div className={styles.text}>{children}</div>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
