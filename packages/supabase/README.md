# @app/supabase **(Optional integration)**

Typed Supabase clients + generated database types. **This package only exists if
you adopt the Optional Supabase integration** (see
[docs/integrations.md](../../docs/integrations.md)). If you choose a different
backend, delete this package and write your adapters in `@app/infrastructure`
against your own client.

> Agents: read [AGENTS.md](../../AGENTS.md) first.

## What lives here

| Client                          | Use from                        | Honors                                             |
| ------------------------------- | ------------------------------- | -------------------------------------------------- |
| `createSupabaseBrowserClient()` | `'use client'` components       | the user's session                                 |
| `getServerSupabase()`           | route handlers / server actions | the user's session (SSR cookies) → **RLS applies** |
| `createSupabaseAdminClient()`   | webhooks / crons only           | nothing — **bypasses RLS**                         |

Plus the generated `database.types.ts` (regenerate after a schema change and
commit it so `typecheck` sees new columns).

## Rules

1. **Server reads/writes use the session client** so RLS enforces authorization.
2. **The admin client bypasses RLS** — use it only for session-less contexts or
   operations already authorized in the application layer. **Never enforce
   authorization on it.** See pitfall #8-style notes in [AGENTS.md](../../AGENTS.md).
3. **Reading another user's public profile** must go through a definer-equivalent
   public view, not the base table, if the base table's row-level policy is
   owner-only — otherwise the read silently returns nothing for everyone but the
   owner. (This is a generic RLS gotcha worth re-checking in your schema.)
4. **Generated types are the contract.** A green typecheck against freshly
   regenerated types proves the schema and app code agree.

## Migrations

Live under `supabase/migrations/` at the repo root. Each starts with a SQL-comment
**preamble** (title + Context + Impact). **Never edit an applied migration — add a
follow-up.** If CI/CD applies migrations on deploy, don't run them by hand; when
you can't run the DB locally, hand-edit the generated types to match and note
that they'll be regenerated post-deploy.
