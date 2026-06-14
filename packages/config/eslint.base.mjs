// Shared ESLint flat config for @app workspace packages.
//
// apps/web has its own framework-specific config and does NOT extend this file
// directly (it imports the exported rule constants below). Library packages
// (domain, application, infrastructure, types) consume this as their base via a
// one-line `eslint.config.mjs`:
//
//   export { default } from '@app/config/eslint/base';
//
// Kept intentionally minimal so adoption doesn't explode with pre-existing
// violations. Tighten over time.

import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * Ban laundering values through `as never`. Applied repo-wide (this base's
 * default block plus apps/web's own config, which imports this const). Keep it a
 * pure ratchet: green today, fails the build the moment an `as never` reappears.
 * For branded ids use the smart constructor (e.g. `WidgetId(value)`); for DB
 * write payloads use the generated insert/update types.
 */
export const noAsNeverRule = {
  selector: 'TSAsExpression > TSNeverKeyword',
  message:
    'Do not launder values through `as never`. Use the smart constructor for branded ids, or the generated insert/update types for DB write payloads.',
};

/**
 * Onion-layer purity ratchet for the pure inner layers (domain, application —
 * ADR 0001). Returns a flat-config block that bans outward/framework imports:
 * each layer passes the outer layers and frameworks it must not reach in
 * `bannedImports`.
 *
 *   // packages/domain/eslint.config.mjs
 *   import base, { purityRatchet } from '@app/config/eslint/base';
 *   export default [
 *     ...base,
 *     purityRatchet({ bannedImports: ['next', 'next/*', 'react', '@app/infrastructure', '@app/application'] }),
 *   ];
 */
export const purityRatchet = ({ bannedImports }) => ({
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: bannedImports,
            message:
              'Inner Onion layers must stay framework- and persistence-free and may not import outer layers (ADR 0001).',
          },
        ],
      },
    ],
  },
});

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.turbo/**',
      'coverage/**',
      '*.tsbuildinfo',
      '**/*.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-restricted-syntax': ['error', noAsNeverRule],
    },
  },
  {
    // Test doubles legitimately cast partial mocks to an injection type
    // (`client as never`); the production ban targets domain laundering, not
    // specs. Keep the ratchet off for test files only.
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: { 'no-restricted-syntax': 'off' },
  },
];
