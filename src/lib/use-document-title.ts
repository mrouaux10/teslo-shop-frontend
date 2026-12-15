import { useEffect } from 'react';

const APP_NAME = 'Teslo Shop';

/** Each page names the tab, which is also what a screen reader announces after navigating. */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
