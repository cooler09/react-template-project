// apps/web ships its own framework-aware ESLint config. It does NOT extend the
// library base wholesale (that base doesn't pull in Next's rules), but it does
// import the shared `as never` ban so the ratchet covers the app too.
import next from 'eslint-config-next';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import { noAsNeverRule } from '@app/config/eslint/base';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'dist/**',
      '.turbo/**',
      'next-env.d.ts',
      'tests/**',
      'playwright.config.ts',
      'playwright-report/**',
      'test-results/**',
      'coverage/**',
    ],
  },
  ...next,
  ...nextCoreWebVitals,
  {
    rules: {
      'no-restricted-syntax': ['error', noAsNeverRule],
    },
  },
  // ----------------------------------------------------------------------------
  // Where the CTA / field class-vocabulary ratchets go (see docs/design-system.md).
  // After you migrate hand-rolled class strings to the shared vocabularies, add
  // `no-restricted-syntax` selectors here that error on the raw patterns (e.g. a
  // filled-primary button string, or a local `const inputClass = '…'`). Migrate
  // to zero first, THEN turn the rule to `error` — ESLint rules are
  // single-severity, so a "warn" phase doesn't work as a ratchet.
  // ----------------------------------------------------------------------------
];

export default config;
