import { cx } from '../../lib/cx';
import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Decorative: whoever shows it also says, in words, what is loading. */
export function Spinner({ size = 'md', className }: SpinnerProps) {
  return <span className={cx(styles.spinner, styles[size], className)} aria-hidden="true" />;
}
