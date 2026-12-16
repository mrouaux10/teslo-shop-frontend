import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';

import { ServerWakeNotice } from '../ServerWakeNotice';
import { Toaster } from '../toast/Toaster';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstPage = useRef(true);

  // Al cambiar de página se vuelve arriba y el foco pasa al contenido nuevo, así quien
  // navega con teclado o lector de pantalla no queda en el link que tocó.
  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="main">
        <Outlet />
      </main>
      <Footer />
      <ServerWakeNotice />
      <Toaster />
    </div>
  );
}
