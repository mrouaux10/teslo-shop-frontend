import { Link, useLocation, useNavigate } from 'react-router';

import { isAdmin, useLogout, useSession } from '../../auth/session';
import { showToast } from '../toast/toast-store';
import { Button, ButtonLink } from '../ui/Button';
import styles from './Header.module.css';
import { Logo } from './Logo';

function initials(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase());
  return letters.slice(0, 2).join('') || '?';
}

export function Header() {
  const { user, status } = useSession();
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();

  async function signOut() {
    await logout();
    showToast('You signed out.');
    navigate('/');
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <Logo />
          <span>
            Teslo <span className={styles.brandMuted}>Shop</span>
          </span>
        </Link>

        <nav className={styles.actions} aria-label="Account">
          {status === 'pending' ? (
            <span className={styles.placeholder} />
          ) : user ? (
            <>
              <ButtonLink to="/products/new" size="sm">
                <span aria-hidden="true">+</span>
                <span className={styles.collapsible}>New product</span>
              </ButtonLink>
              <span className={styles.user}>
                <span className={styles.avatar} aria-hidden="true">
                  {initials(user.fullName)}
                </span>
                <span className={styles.collapsible}>
                  <span className={styles.userName}>{user.fullName}</span>
                  <span className={styles.role}>{isAdmin(user) ? 'Admin' : 'User'}</span>
                </span>
              </span>
              <Button variant="ghost" size="sm" onClick={signOut}>
                Sign out
              </Button>
            </>
          ) : (
            location.pathname !== '/login' && (
              <ButtonLink to="/login" state={{ from: location }} variant="secondary" size="sm">
                Sign in
              </ButtonLink>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
