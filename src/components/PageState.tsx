import type { ReactNode } from 'react';

import { Spinner } from './ui/Spinner';

export function PageLoader({ label }: { label: string }) {
  return (
    <div className="page-state" role="status">
      <Spinner size="lg" />
      <p className="page-state__text">{label}</p>
    </div>
  );
}

// Una página sin nada para mostrar: no encontrado, sin permiso, un error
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
    <div className="page-state">
      <h1 className="page-state__title">{title}</h1>
      {children && <div className="page-state__text">{children}</div>}
      {actions && <div className="page-state__actions">{actions}</div>}
    </div>
  );
}
