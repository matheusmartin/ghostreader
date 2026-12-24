import preact from '@preact/preset-vite';
import { defineConfig } from 'vitest/config';

// Relative base: the built app works from any folder (GitHub Pages, a sub-path,
// a local server).
export default defineConfig({
  base: './',
  plugins: [preact()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'logic',
          include: ['src/{model,data,services}/**/*.test.js'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          include: ['src/app/**/*.test.{js,jsx}'],
          environment: 'happy-dom',
        },
      },
    ],
  },
});
