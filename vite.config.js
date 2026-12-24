import { defineConfig } from 'vitest/config';

// Relative base: the built app works from any folder (GitHub Pages, a sub-path, a local server).
export default defineConfig({
  base: './',
  test: {
    include: ['src/**/*.test.js'],
    environment: 'node',
  },
});
