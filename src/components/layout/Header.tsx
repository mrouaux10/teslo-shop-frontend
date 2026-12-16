import { Link, useLocation, useNavigate } from 'react-router';

import { isAdmin, useLogout, useSession } from '../../auth/session';
import { showToast } from '../toast/toast-store';
import { Button, ButtonLink } from '../ui/Button';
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
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__brand">
          <Logo />
          <span className="header__brand-text">
            Teslo <span className="header__brand-muted">Shop</span>
          </span>
        </Link>

        <nav className="header__actions" aria-label="Account">
          {status === 'pending' ? (
            <span className="header__placeholder" />
          ) : user ? (
            <>
              <ButtonLink to="/products/new" size="sm">
                <span aria-hidden="true">+</span>
                <span className="header__collapsible">New product</span>
              </ButtonLink>
              <span className="header__user">
                <span className="header__avatar" aria-hidden="true">
                  {initials(user.fullName)}
                </span>
                <span className="header__collapsible">
                  <span className="header__name">{user.fullName}</span>
                  <span className="header__role">{isAdmin(user) ? 'Admin' : 'User'}</span>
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
