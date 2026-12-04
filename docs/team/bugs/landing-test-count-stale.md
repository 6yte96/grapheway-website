---
type: bug
severity: P2
status: open
created: 2026-12-04
description: The landing page stats say 170 passing tests, the 0.3.0 count, while the current release is 0.4.0 and the changelog shows tests were added in both 0.3.2 and 0.4.0.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-04T04:20:00Z
---

# P2: the landing test count is the 0.3.0 figure

## Impact

The landing page stats block renders `170` next to `Passing tests`, beside the
claim `Verified against packages/grapheway at v0.4.0`. The `CHANGELOG.md`
records `170 tests, 491 assertions` in the `0.3.0` section. `0.3.2` added the
17-test Worker parity suite and `0.4.0` added budget, kill-switch, snapshot and
env tests on top of it, so the rendered count belongs to an older release. A
visitor who checks the changelog sees two different numbers for the same
project.

Not P0 or P1: it is a stale marketing stat on the landing page, not a broken
flow, a wrong release claim or data loss. The 0.4.0 release page itself is
correct. Do not block the page on this ticket.

## Reproduction

```
$ grep -n 'Passing Tests' project.config.ts
234:      { number: "170", label: "Passing Tests" },

$ grep -o 'Passing tests' out/index.html | wc -l
1
$ grep -o '>"170"\|170' out/index.html | head
170

$ curl -s https://raw.githubusercontent.com/6yte96/grapheway/main/CHANGELOG.md \
    | grep -n 'Test count'
166:- Test count: 170 tests, 491 assertions.   # inside the 0.3.0 section
```

## Expected vs actual

- **Expected:** the landing stat is the current released test count, or the
  label names the version it belongs to.
- **Actual:** `170` is the `0.3.0` count and is rendered as current next to the
  `v0.4.0` verification line.

## Evidence

The changelog section boundaries confirm the attribution:

- `## [0.4.0]`: adds `deploy/demo-core` tests, the adapter suite running the
  17-test 0.3.2 parity suite on a fake adapter, plus budget, kill-switch,
  snapshot and env tests. No total is printed.
- `## [0.3.2]`: no test count printed.
- `## [0.3.0]`: `Test count: 170 tests, 491 assertions.`

The exact 0.4.0 total is not printed in the changelog and was not derived from
an estimate. Verifying it needs the released package's own test run.

## Fix direction

Product Designer or Frontend Designer owns the copy, not QA. Run the released
package test suite (`grapheway@0.4.0`) and use the measured total with the same
`491 assertions` style, or change the label to name the version the number
describes. Do not edit `project.config.ts` from QA, and do not guess the count.
