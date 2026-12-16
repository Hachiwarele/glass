import { defineConfig } from 'vite';

export default defineConfig({
  root: 'app',
  build: { outDir: '../dist', emptyOutDir: true },
  base: './',
  esbuild: { jsx: 'automatic' },
});
