// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { mayImport } from './tools/checks/rules.mjs';

const libraries = Object.keys(mayImport);

/** Text is data, never markup (docs/detailed-designs/architecture.md, Security). */
const noMarkup = [
  {
    selector: 'CallExpression[callee.property.name=/^bypassSecurityTrust/]',
    message: "Never turn off Angular's sanitiser. Render text with interpolation.",
  },
  {
    selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML)$/]',
    message: 'Render text with interpolation, never as markup.',
  },
];

/** @param {string} library */
const importRule = (library) => ({
  files: [`projects/${library}/**/*.ts`],
  rules: {
    '@typescript-eslint/no-restricted-imports': [
      'error',
      {
        paths: libraries
          .filter((other) => !mayImport[library].includes(other))
          .map((other) => ({
            name: `@telo-run/${other}`,
            message:
              other === library
                ? 'Import within the library by relative path.'
                : `${library} may not import ${other}. See docs/detailed-designs/architecture.md.`,
          })),
        patterns: [
          { regex: '^(\\.\\./){3,}', message: 'Import a library by its package name.' },
          ...(library === 'domain'
            ? [{ regex: '^[^.]', message: 'The domain library imports nothing.' }]
            : []),
        ],
      },
    ],
  },
});

export default defineConfig([
  globalIgnores([
    'dist',
    '.angular',
    'coverage',
    'tools/checks/examples',
    'test-results',
    'playwright-report',
  ]),
  {
    files: ['**/*.mjs'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      globals: {
        clearTimeout: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        process: 'readonly',
        setTimeout: 'readonly',
        URL: 'readonly',
      },
    },
  },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended, tseslint.configs.stylistic],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-syntax': ['error', ...noMarkup],
    },
  },
  {
    files: ['projects/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'tr', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'tr', style: 'kebab-case' },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-standalone': 'error',
      '@angular-eslint/component-max-inline-declarations': ['error', { template: 0, styles: 0 }],
    },
  },
  ...libraries.map(importRule),
  {
    files: ['projects/**/*.ts'],
    ignores: ['projects/infrastructure/src/bluetooth/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'navigator',
          property: 'bluetooth',
          message: 'Only infrastructure/src/bluetooth/ uses Web Bluetooth.',
        },
      ],
    },
  },
  {
    files: ['projects/domain/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use SeededRandom, so a race repeats.' },
        { object: 'Date', property: 'now', message: 'The caller gives the time.' },
      ],
    },
  },
  {
    files: ['projects/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
]);
