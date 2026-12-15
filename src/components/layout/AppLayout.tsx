import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';

import { ServerWakeNotice } from '../ServerWakeNotice';
import { Toaster } from '../toast/Toaster';
import styles from './AppLayout.module.css';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstPage = useRef(true);

  // A new page starts at the top, and keyboard and screen reader users start at its
  // content instead of wherever the focus was on the previous page.
  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <ServerWakeNotice />
      <Toaster />
    </div>
  );
}
