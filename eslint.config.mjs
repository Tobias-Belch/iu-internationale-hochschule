import astro from 'eslint-plugin-astro';
import ts from 'typescript-eslint';

export default [
  { ignores: ['pages/**', '.astro/**', 'test-results/**', '.worktrees/**', 'coverage/**', 'playwright-report/**'] },
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['**/*.astro'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: {
      'astro/jsx-a11y/no-static-element-interactions': 'error',
      'astro/jsx-a11y/click-events-have-key-events': 'error',
    },
  },
];
