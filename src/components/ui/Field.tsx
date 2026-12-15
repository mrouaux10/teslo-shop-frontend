import { useId, type ComponentProps, type ReactNode } from 'react';

import { cx } from '../../lib/cx';
import styles from './Field.module.css';

interface FieldProps {
  label: string;
  /** Shown under the control; read by screen readers together with the label. */
  hint?: ReactNode;
  error?: string;
  /** Marks the field as optional in the label. Required is the default. */
  optional?: boolean;
  className?: string;
}

function useFieldIds(hint: ReactNode, error: string | undefined) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return { id, hintId, errorId, describedBy };
}

function Label({
  htmlFor,
  label,
  optional,
}: {
  htmlFor: string;
  label: string;
  optional?: boolean;
}) {
  return (
    <label className={styles.label} htmlFor={htmlFor}>
      {label}
      {optional && <span className={styles.optional}> (optional)</span>}
    </label>
  );
}

function Messages(props: { hint: ReactNode; hintId?: string; error?: string; errorId?: string }) {
  return (
    <>
      {props.error && (
        <p id={props.errorId} className={styles.error}>
          {props.error}
        </p>
      )}
      {props.hint && (
        <p id={props.hintId} className={styles.hint}>
          {props.hint}
        </p>
      )}
    </>
  );
}

export function TextField({
  label,
  hint,
  error,
  optional,
  className,
  ...input
}: FieldProps & ComponentProps<'input'>) {
  const ids = useFieldIds(hint, error);
  return (
    <div className={cx(styles.field, className)}>
      <Label htmlFor={ids.id} label={label} optional={optional} />
      <input
        id={ids.id}
        className={cx(styles.control, error && styles.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        {...input}
      />
      <Messages hint={hint} hintId={ids.hintId} error={error} errorId={ids.errorId} />
    </div>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  optional,
  className,
  ...textarea
}: FieldProps & ComponentProps<'textarea'>) {
  const ids = useFieldIds(hint, error);
  return (
    <div className={cx(styles.field, className)}>
      <Label htmlFor={ids.id} label={label} optional={optional} />
      <textarea
        id={ids.id}
        className={cx(styles.control, styles.textarea, error && styles.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        {...textarea}
      />
      <Messages hint={hint} hintId={ids.hintId} error={error} errorId={ids.errorId} />
    </div>
  );
}
