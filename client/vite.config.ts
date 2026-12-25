import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');
  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      host: true,
      proxy: { '/api': { target: env.API_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true } },
    },
    build: {
      target: 'es2022',
      // Three.js is one large file by nature. It loads on demand, after the page is usable.
      chunkSizeWarningLimit: 1100,
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: false,
      // Node's fetch needs a full address; the browser build keeps the relative one.
      env: { VITE_API_BASE_URL: 'http://localhost/api' },
    },
  };
});
