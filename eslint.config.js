// `npm run check`: finds mistakes that a JavaScript build lets through, such as an undefined name,
// an unused import or a `switch` case that falls through. The build runs it first.

import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'work/', '.claude/'] },
  js.configs.recommended,
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-fallthrough': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tests/**/*.js', '*.config.js'], languageOptions: { globals: globals.node } },
  // Playwright runs parts of the scripts inside the page.
  { files: ['scripts/**/*.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
