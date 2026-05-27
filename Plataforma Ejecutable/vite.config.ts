import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' => el build usa rutas relativas, así el dist se puede servir
// desde cualquier carpeta (incluido `python -m http.server`).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,
  },
});
