# @app/application

The **application layer** — CQRS command/query handlers. Pure orchestration: no
framework, no database. Handlers load aggregates through ports, call domain
methods, and save. They throw typed `DomainError` subclasses.

> Agents: read [AGENTS.md](../../AGENTS.md) and [docs/architecture.md](../../docs/architecture.md) first.

## Suggested layout

```
src/
├── commands/                    # write side
│   ├── create-widget.handler.ts
│   ├── create-widget.handler.test.ts
│   └── ...
└── queries/                     # read side (denormalized read models)
    └── ...
```

## What a handler does

```ts
export class CreateWidgetHandler {
  constructor(
    private readonly widgets: WidgetRepository, // a domain PORT, injected
    private readonly analytics?: AnalyticsPort, // optional outbox sink
  ) {}

  async execute(cmd: CreateWidgetCommand): Promise<WidgetId> {
    const widget = Widget.create(cmd); // domain enforces invariants
    await this.widgets.save(widget);
    dispatchOutbox(widget, this.analytics); // drain domain events after save
    return widget.id;
  }
}
```

## Rules

1. **Depend on domain ports, not concrete adapters.** The concrete repo is
   injected by the composition root in `apps/web`. This keeps the layer testable
   with a fake repo and free of persistence.
2. **No framework imports.** No `next`, no React, no DB SDK — enforced by the
   `purityRatchet` lint rule.
3. **Throw typed `DomainError`s.** Never return string codes. The HTTP boundary
   maps them ([ADR 0004](../../docs/adr/0004-typed-domain-errors.md)).
4. **Drain the outbox after `save()`.** `raise()` on an aggregate does not imply
   delivery — a handler that persists an event-raising aggregate must dispatch
   its events (analytics/notifications) immediately after saving. Keep the mapper
   fail-quiet so handlers that currently raise nothing captured are safe no-ops.

## Testing

```bash
pnpm --filter @app/application test
```

Cover the **happy path and each typed-error branch** with a fake repository.
Example: `join` rejects when at capacity (`CapacityExceededError`), when already
joined (`ConflictError`), when the aggregate is missing (`NotFoundError`).
