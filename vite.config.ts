import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Fail the build instead of shipping a site that calls an undefined API.
  // The URL comes from .env.<mode> or from the environment (Netlify, CI).
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  if (!VITE_API_URL) {
    throw new Error(`VITE_API_URL is not set for mode "${mode}". See .env.development.`);
  }

  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  };
});
