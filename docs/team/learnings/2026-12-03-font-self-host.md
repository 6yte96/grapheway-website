---
type: learning
kind: rule
created: 2026-12-03
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# Rule: self-host build-time third-party fonts before a release that would otherwise gamble on a network flake

The `next/font` package can fail a production build when it cannot fetch Google
Fonts over the network. The failure is intermittent (reproduced 18/45 requests
in one environment, 0/45 in another) and depends on DNS, CDN, and user-agent
factors. If a release ships a measurement feature or any user-facing change on a
build that can non-deterministically fail for a third-party network dependency,
the success of the release becomes a coin flip. Self-hosting the fonts with
`next/font/local` and byte-identical latin woff2 files in `src/lib/fonts/`
removes the network dependency entirely. This fix should be completed as a
prerequisite of any release that touches the build pipeline, not as a
post-release follow-up.

**Link:** `spec.md` (D4), `test-report.md` P2 finding,
`operations/runbooks/website.md` font verification, `test-report.md` step 5
build log
