import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy no dev server: o front chama /api/... e o Vite repassa para a API na 3000.
// ponytail: resolve CORS sem middleware nem dependencia no backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (caminho) => caminho.replace(/^\/api/, ''),
      },
    },
  },
});
