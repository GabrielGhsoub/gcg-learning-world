import { defineConfig } from 'vite';

// A relative base lets the same build run from any folder: a GitHub Pages project path,
// a preview host or a plain local folder.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 800,
  },
});
