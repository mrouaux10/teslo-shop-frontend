import type { ComponentProps } from 'react';
import { Link } from 'react-router';

import { cx } from '../../lib/cx';
import styles from './Button.module.css';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

interface StyleProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}

const classes = ({ variant = 'primary', size = 'md', block = false }: StyleProps, extra?: string) =>
  cx(styles.button, styles[variant], size === 'sm' && styles.sm, block && styles.block, extra);

type ButtonProps = ComponentProps<'button'> &
  StyleProps & {
    /** Shows a spinner and blocks clicks while an action runs. */
    loading?: boolean;
  };

export function Button({
  variant,
  size,
  block,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, block }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}

/** A link that looks like a button: it navigates, so it stays a link for assistive tech. */
export function ButtonLink({
  variant,
  size,
  block,
  className,
  ...rest
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={classes({ variant, size, block }, className)} {...rest} />;
}
