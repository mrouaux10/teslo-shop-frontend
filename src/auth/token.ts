// El token va en localStorage y no en una cookie: la API lo pide en el header Authorization
// y vive en otro dominio (Render) que la app (Netlify). La contra es que cualquier script de
// la página lo puede leer, por eso el deploy manda una Content-Security-Policy estricta.
export const TOKEN_STORAGE_KEY = 'teslo-shop.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_STORAGE_KEY),
};
