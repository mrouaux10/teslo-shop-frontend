import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    // A fake host: every request in the tests goes through a mocked fetch.
    env: { VITE_API_URL: 'http://api.test/api' },
    restoreMocks: true,
    unstubGlobals: true,
  },
});
