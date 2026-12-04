---
type: learning
kind: trap
created: 2026-12-03
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# Trap: Vercel does not set `NEXT_PUBLIC_VERCEL_ENV`; gate on `VERCEL_ENV` in the server layout

Vercel does not inject `NEXT_PUBLIC_VERCEL_ENV` into the runtime environment.
The only reliable way to separate preview from production is the build-time flag
`process.env.VERCEL_ENV === "production"` in the server layout
(`src/app/layout.tsx`). Relying on `mode="production"` on the `<Analytics />`
component does not work because `mode` only sets `window.vam` and the default
environment is derived from `NODE_ENV`, which is `production` in a preview
build. Fail closed: a missing or unexpected `VERCEL_ENV` means no analytics data
is sent. This gate was verified live in step 3 (QA test report) and step 7
(analytics release live gate).

**Link:** `spec.md` (D1), `test-report.md` step 3, `test-report.md` step 7,
`production.md` verification output
