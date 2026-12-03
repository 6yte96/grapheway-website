---
type: hub
description: The supervised step chain, one handoff per step.
generated:
  by: human:founder
  at: 2026-11-30T00:00:00Z
---

# Handoffs

One document per step under `handoffs/`. The next agent starts by retrieving the
latest one.

## Chain

1. [Step 1](handoffs/step1.md): recovered the production defect to a commit
   boundary; specified the deploy and the twelve live checks. Next: DevOps
   Engineer.
2. [Step 2](handoffs/step2.md): deployed a cold `4fa8940` build to production,
   proved P1 to P12 on the domain, tested rollback both ways, and reconciled the
   deploy path. Next: QA Engineer.
3. [Step 3](handoffs/step3.md): re-ran P1 to P12 live, confirmed attribution and
   body hashes, re-tested rollback and restored the recovered build, and triaged
   the font flake as a P2 follow-up. No open P0/P1. Verdict SHIP. Next: SEO
   Engineer.
4. [Step 4](handoffs/step4.md): specified the measurement slice. Cookieless
   Vercel Web Analytics and Speed Insights, gated to the production build by
   `VERCEL_ENV`, no consent banner, no PII, font self-host as a prerequisite,
   one commit and one production build. Next: Frontend Designer.
5. [Step 5](handoffs/step5.md): self-hosted the three landing fonts with
   byte-identical latin woff2 and added Vercel Web Analytics and Speed Insights
   behind the `VERCEL_ENV` production gate. The production build keeps both
   scripts; the local build exits 0. Next: QA Engineer.
6. [Step 6](handoffs/step6.md): shipped `24e948c` to production as
   `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec`. Both `_vercel` scripts serve 200, the
   agent surface, seven routes, robots, sitemap and canonical are unchanged, and
   `4fa8940` is the rollback target. Next: QA Engineer.

## Blocked

## Decisions needed
