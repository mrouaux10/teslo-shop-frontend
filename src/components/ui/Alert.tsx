import type { ReactNode } from 'react';

interface AlertProps {
  tone?: 'error' | 'warning' | 'info' | 'success';
  title?: string;
  children?: ReactNode;
  // Un botón o link al lado del mensaje, como "Try again"
  action?: ReactNode;
}

export function Alert({ tone = 'error', title, children, action }: AlertProps) {
  return (
    // role="alert" hace que el lector de pantalla lea el error apenas aparece
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <div className="alert__body">
        {title && <p className="alert__title">{title}</p>}
        {children && <div>{children}</div>}
      </div>
      {action && <div className="alert__action">{action}</div>}
    </div>
  );
}
