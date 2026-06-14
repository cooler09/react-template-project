# @app/domain

The **domain layer**. Pure TypeScript — no framework, no database, no I/O.
Everything an `application` handler needs to enforce business rules lives here.

> Agents: read [AGENTS.md](../../AGENTS.md) and [docs/architecture.md](../../docs/architecture.md) first.

## Suggested layout

```
src/
├── widgets/                     # example aggregate (rename to your domain)
│   ├── widget.ts                # Aggregate root
│   ├── enums.ts                 # Status, Kind, …
│   ├── rules.ts                 # Pure functions (e.g. isTransitionAllowed)
│   ├── value-objects.ts         # Capacity, Money, … (validated on construction)
│   ├── events.ts                # Domain events the aggregate emits
│   └── widget-repository.ts     # Port (interface) + read-model shapes
└── shared/
    ├── aggregate-root.ts        # Base class: id + domain-events buffer
    ├── brand.ts                 # type Brand<T, B> + smart constructors for ids
    └── result.ts                # DomainError hierarchy
```

`src/index.ts` is a transparent barrel re-exporting each subfolder's `index.ts`,
so consumers `import { Widget, NotFoundError, WidgetId } from '@app/domain'`
without knowing the folder layout.

## Core rules

1. **No imports from outside the domain** (only `@app/types`). No framework, no
   DB, no React, no outer layers — enforced by the `purityRatchet` lint rule.
2. **Aggregates enforce their own invariants.** State changes go through methods
   (`widget.activate()`), never field assignment from outside. Fields are
   `private` with `readonly` getters.
3. **Pure functions in `rules.ts`** for yes/no questions that don't need the
   aggregate's identity — reusable from validators, handlers, and migrations.
4. **Errors are typed** — throw a `DomainError` subclass; never
   `throw new Error('NOT_FOUND')`. See [ADR 0004](../../docs/adr/0004-typed-domain-errors.md).
5. **Repository ports live with the aggregate.** Adapters live in
   `@app/infrastructure`.

## CQRS read vs. write

The repository port mixes two concerns intentionally:

| Method shape                     | Purpose                        | Returns                |
| -------------------------------- | ------------------------------ | ---------------------- |
| `findById(id)` / `save(agg)`     | Write — load → mutate → save   | the aggregate          |
| `search(...)` / `getDetail(...)` | Read — denormalized for the UI | `*Summary` / `*Detail` |

**Don't load an aggregate just to render it** — use a read model.

## Adding a state-changing operation

1. Add a method on the aggregate; validate preconditions, throw a typed error,
   mutate state, push a domain event.
2. Add a unit test covering the happy path and each guard.
3. Add a command + handler in `@app/application` that calls `findById → method → save`.
4. Add a port method only if the operation can't be "load, mutate, save".

## Adding a new aggregate

1. New folder under `src/<thing>/`.
2. Extend `AggregateRoot<TId>` from `shared/aggregate-root.ts`.
3. Brand the id: `export type FooId = Brand<string, 'FooId'>` + a smart constructor.
4. Add a `<thing>-repository.ts` port in the same folder.
5. Re-export from the subfolder `index.ts`.

## Testing

```bash
pnpm --filter @app/domain test
```

Tests are colocated as `*.test.ts` (Vitest). Domain tests should **not** mock
anything — if you want to mock, the dependency probably doesn't belong here.
