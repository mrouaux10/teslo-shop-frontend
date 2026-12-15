/**
 * Where the session token lives between visits.
 *
 * localStorage and not a cookie: the API authenticates with an `Authorization: Bearer`
 * header, and it lives on another domain (Render) than this app (Netlify), where a
 * cookie would be third-party and browsers block those more and more. The cost is that
 * any script running on the page can read it, so the deploy sends a strict
 * Content-Security-Policy (see netlify.toml) and nothing renders raw HTML.
 */
export const TOKEN_STORAGE_KEY = 'teslo-shop.token';

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      // Storage can be disabled (some private modes): behave as signed out.
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
      // The session still works for this visit; it just won't survive a reload.
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Nothing to clear.
    }
  },
};
