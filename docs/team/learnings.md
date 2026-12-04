---
type: hub
description: Durable memory, one fact per document. Traps, rules, and corrections.
generated:
  by: human:founder
  at: 2026-11-30T00:00:00Z
---

# Learnings

One fact per document under `learnings/`. Only write what the next session needs
and the code, spec, or tickets do not already say.

## Traps

- [Vercel does not set
  `NEXT_PUBLIC_VERCEL_ENV`](learnings/2026-12-03-vercel-env-gate.md): gate on
  `VERCEL_ENV` in the server layout; the runtime gate is the privacy control.

## Rules

- [Production rollback tests must be
  atomic](learnings/2026-12-03-rollback-atomic.md): pair every promote with a
  restore trap; never run one on a quota-bound model.
- [Self-host build-time fonts before
  release](learnings/2026-12-03-font-self-host.md): remove the
  `next/font/google` network dependency before a deploy.

## Corrections
