// Code checks. Prettier does the format. Run: npm run lint. See CLAUDE.md,
// "Dependencies between layers".
import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

/**
 * A rule that lets a layer import only from the listed folders of `src/`, and
 * from no package.
 * @param {string[]} allowed The other layers that this layer can use, for
 *     example `["model"]`.
 * @returns {import('eslint').Linter.RuleEntry}
 */
function onlyImports(allowed) {
  const others = ['model', 'data', 'services', 'app'];
  return [
    'error',
    {
      patterns: [
        {
          regex: '^(?![./])',
          message:
            'This layer uses no package. See CLAUDE.md, "Dependencies between layers".',
        },
        ...others
          .filter((layer) => !allowed.includes(layer))
          .map((layer) => ({
            regex: `^\\.\\./(\\.\\./)*${layer}/`,
            message: `This layer cannot use ${layer}. See CLAUDE.md, "Dependencies between layers".`,
          })),
      ],
    },
  ];
}

export default [
  { ignores: ['dist/', 'work/', 'coverage/', '.claude/'] },
  js.configs.recommended,
  jsdoc.configs['flat/recommended-typescript-flavor-error'],
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: globals.es2024,
    },
    rules: {
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'prefer-const': 'error',
      'no-var': 'error',
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: true,
          },
        },
      ],
      'jsdoc/require-param': ['error', { checkDestructured: false }],
      'jsdoc/check-param-names': ['error', { checkDestructured: false }],
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/require-property-description': 'off',
      'jsdoc/no-defaults': 'off',
      'jsdoc/tag-lines': 'off',
      'jsdoc/no-undefined-types': 'off',
      'jsdoc/reject-any-type': 'off',
    },
  },
  // No browser API: the tests of these layers run in Node.js.
  {
    files: ['src/model/**'],
    rules: { 'no-restricted-imports': onlyImports([]) },
  },
  {
    files: ['src/data/**'],
    languageOptions: { globals: { console: 'readonly' } },
    rules: { 'no-restricted-imports': onlyImports(['model']) },
  },
  {
    files: ['src/services/**'],
    languageOptions: { globals: globals.browser },
    rules: { 'no-restricted-imports': onlyImports(['model', 'data']) },
  },
  { files: ['src/app/**'], languageOptions: { globals: globals.browser } },
  // Tests import vitest, Node.js modules and helpers.
  {
    files: ['src/**/*.test.{js,jsx}', 'src/**/testing/**'],
    languageOptions: { globals: globals.node },
    rules: { 'no-restricted-imports': 'off', 'jsdoc/require-jsdoc': 'off' },
  },
  { files: ['*.config.js'], languageOptions: { globals: globals.node } },
  // Playwright runs parts of the scripts inside the page.
  {
    files: ['scripts/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  // The script that index.html loads as it is, and the service worker.
  {
    files: ['public/**/*.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
];
