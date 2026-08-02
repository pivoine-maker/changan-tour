import { defineConfig } from 'vite';

export default defineConfig({
  base: '/changan-tour/',
  build: {
    chunkSizeWarningLimit: 700
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
});
