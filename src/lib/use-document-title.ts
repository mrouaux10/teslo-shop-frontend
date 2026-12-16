import { useEffect } from 'react';

const APP_NAME = 'Teslo Shop';

// El título de la pestaña es también lo que anuncia el lector de pantalla al navegar
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
