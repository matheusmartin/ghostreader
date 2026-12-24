// Code checks. Prettier does the format. Run: npm run lint. The folder rules are in docs/architecture.md, "Layers".
import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

/** The folders of src/ with code, and the folders that each one can import from. */
const LAYERS = {
  model: [],
  input: [],
  data: ['model'],
  lib: ['model'],
  charts: ['model', 'lib'],
  screens: ['model', 'lib', 'charts'],
  ui: ['model', 'lib', 'charts', 'screens', 'data', 'input'],
  print: ['model', 'lib', 'charts', 'screens', 'ui'],
};

/** The files of src/ that a folder can import. Only src/main.js imports from all folders. */
const ROOT_FILES = { lib: ['router.js'], ui: ['router.js'] };

/**
 * A rule that lets a folder import only from the listed folders of `src/`, and from no package.
 * @param {string} layer
 * @returns {import('eslint').Linter.RuleEntry}
 */
function onlyImports(layer) {
  const allowed = LAYERS[layer].map((other) => `${other}/`).concat(ROOT_FILES[layer] ?? []);
  const others = allowed.length > 0 ? `(?!${allowed.join('|').replaceAll('.', '\\.')})` : '';
  return [
    'error',
    {
      patterns: [
        { regex: '^(?![./])', message: 'The app uses no package. See docs/architecture.md.' },
        { regex: `^\\.\\./${others}`, message: `src/${layer}/ cannot use this. See docs/architecture.md, "Layers".` },
      ],
    },
  ];
}

/** An exported function gives the types of its parameters and of its result. */
const EXPORTED = ['ExportNamedDeclaration > FunctionDeclaration'];

export default [
  { ignores: ['dist/', 'work/', '.claude/'] },
  js.configs.recommended,
  jsdoc.configs['flat/recommended-typescript-flavor-error'],
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-fallthrough': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
      'jsdoc/require-jsdoc': ['error', { publicOnly: true, require: { FunctionDeclaration: true } }],
      'jsdoc/require-param': ['error', { checkDestructured: false, contexts: EXPORTED }],
      'jsdoc/require-returns': ['error', { contexts: EXPORTED }],
      'jsdoc/check-param-names': ['error', { checkDestructured: false }],
      'jsdoc/no-defaults': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/require-property-description': 'off',
      'jsdoc/tag-lines': 'off',
      'jsdoc/no-undefined-types': 'off',
      'jsdoc/reject-any-type': 'off',
    },
  },
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['public/sw.js'], languageOptions: { globals: globals.serviceworker } },
  ...Object.keys(LAYERS).map((layer) => ({
    files: [`src/${layer}/**/*.js`],
    ignores: ['**/*.test.js'],
    rules: { 'no-restricted-imports': onlyImports(layer) },
  })),
  { files: ['src/**/*.test.js', '*.config.js'], languageOptions: { globals: globals.node } },
  // Playwright runs parts of the scripts inside the page.
  { files: ['scripts/**/*.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
