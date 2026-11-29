import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base path so the build works on any GitHub Pages URL
// (https://<user>.github.io/<repo>/) without editing this file.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', sourcemap: false },
});
