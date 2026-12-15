/** Base URL of the API with its `/api` prefix and no trailing slash. Set per build mode in `.env.*`. */
export const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

/**
 * Render's free plan puts the API to sleep after 15 idle minutes, and waking it up takes
 * about a minute. Anything slower than this is a real failure.
 */
export const REQUEST_TIMEOUT_MS = 90_000;
