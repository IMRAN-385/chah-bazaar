import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // bind 0.0.0.0 so the sandboxed preview can reach the dev server
    port: 5173,
    allowedHosts: true, // accept the sandboxed preview host
    // The frontend talks to the backend through same-origin relative URLs;
    // the dev server proxies them to the Express API (no CORS issues).
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
