# @app/infrastructure

The **infrastructure layer** — adapters that implement the domain's ports. This
is the only layer that knows the persistence library, email provider, payment
SDK, etc. exist. It imports `@app/domain` (to implement its interfaces) and never
imports app code.

> Agents: read [AGENTS.md](../../AGENTS.md) and [docs/architecture.md](../../docs/architecture.md) first.

## Suggested layout

```
src/
├── supabase-widget-repository.ts   # implements WidgetRepository (Optional: Supabase)
├── resend-notification-adapter.ts  # implements NotificationPort (Optional: Resend)
├── stripe-payment-adapter.ts       # implements PaymentPort (Optional: Stripe)
└── ...
```

Each file implements a **port defined in the domain**. Which concrete adapter is
used is decided by the **composition root** in `apps/web`, not here.

## Rules

1. **Implement a domain port; don't invent a new public surface.** The domain
   owns the interface; this layer satisfies it.
2. **Map at the boundary.** Convert DB rows (snake_case) to domain values /
   read-model DTOs here. The domain never sees raw rows.
3. **Authorization belongs on the session-scoped client, not the admin client.**
   A write that delegates its authorization check to a DB policy is **unprotected**
   on a service-role client (the policy never fires). Use the admin client only
   for session-less contexts (webhooks, crons) or operations already authorized
   in the application layer. When chasing an authz-bypass, audit the **adapters**
   — one that lazily builds its own admin client hides the gap behind the port.
4. **Swapping a backend is mechanical.** Write a new adapter implementing the same
   port and re-wire the composition root; `domain`/`application` don't change.

## Testing

Adapters are usually validated by the **end-to-end** suite (real DB) rather than
unit tests, since their job is faithful translation to a real backend. Pure
mapping helpers can have unit tests. See [docs/testing.md](../../docs/testing.md).
