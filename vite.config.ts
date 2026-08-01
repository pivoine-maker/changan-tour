import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 700
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
});
