# @app/config

Shared **build-tooling presets** for the monorepo. Today that's the flat ESLint
base every library package extends.

> Agents: read [AGENTS.md](../../AGENTS.md) at the repo root first.

## What's here

| Export          | Source                             | Purpose                                                                                                                             |
| --------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `./eslint/base` | [eslint.base.mjs](eslint.base.mjs) | Flat ESLint config: recommended + `typescript-eslint`, the `as never` ban (`noAsNeverRule`), and the onion `purityRatchet` factory. |

A real `package.json` for this package would map the export, e.g.:

```jsonc
{
  "name": "@app/config",
  "private": true,
  "type": "module",
  "exports": { "./eslint/base": "./eslint.base.mjs" },
}
```

## Using the ESLint base

Each library package has a one-line `eslint.config.mjs`:

```js
export { default } from '@app/config/eslint/base';
```

To add the onion purity ratchet for a pure inner layer, compose it:

```js
import base, { purityRatchet } from '@app/config/eslint/base';

export default [
  ...base,
  purityRatchet({
    bannedImports: ['next', 'next/*', 'react', '@app/infrastructure', '@app/application'],
  }),
];
```

`apps/web` does **not** extend this base directly — it ships its own
framework-aware config and imports only the rule constants (`noAsNeverRule`).

## Adding a shared preset

Prefer expanding this package over creating a new one. New presets (Prettier,
Tailwind, shared `tsconfig`s) belong here so contributors have a single place to
look.
