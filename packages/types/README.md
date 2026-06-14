# @app/types

Shared **DTOs and Zod schemas** importable by any layer. This is the one package
the otherwise-pure domain is allowed to import, so keep it free of framework and
persistence concerns too.

> Agents: read [AGENTS.md](../../AGENTS.md) first.

## What lives here

- **Zod schemas** for input validation at the HTTP boundary — reused by route
  handlers (server) and form validators (browser) so there's one source of truth.
- **Plain DTO types** shared across layers (e.g. a `Pagination` shape, a
  `Result<T, E>` envelope).

```
src/
├── schemas/                 # Zod schemas (createWidgetSchema, …)
├── dto/                     # shared plain types
└── index.ts                 # barrel
```

## Rules

1. **No framework, no DB, no React.** Schemas and types only.
2. **Derive TS types from Zod** with `z.infer<typeof schema>` rather than
   duplicating the shape.
3. **Validate at the boundary, trust inside.** Once a route handler parses input
   with a schema, downstream layers receive typed, validated data.
