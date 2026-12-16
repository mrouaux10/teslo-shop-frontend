// La URL de la API, con el prefijo /api y sin barra al final. Sale de los archivos .env.*
export const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

// Render tarda cerca de un minuto en despertar la API. Si tarda más que esto, es una falla.
export const REQUEST_TIMEOUT_MS = 90_000;
