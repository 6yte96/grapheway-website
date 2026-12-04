---
type: learning
kind: rule
created: 2026-12-03
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# Rule: a production rollback/promote test must be atomic with a restore trap, and must not run on a model that can hit a quota mid-command

A rollback/promote test must move the alias to the previous Ready deployment,
verify the defect is reproduced, then restore the production build — all as one
atomic sequence. If the test is interrupted (e.g. by a free-model quota limit on
the AI agent), production can be left on the old build, requiring supervisor
intervention to restore it. The window between promote and restore is
approximately 20–25 seconds; during that window the domain serves the previous
build. This was recorded as a process risk in the test report (step 7): the
previous QA attempt hit a free-model limit mid-test, leaving production on the
old build for about 20–25 seconds before the supervisor restored it. Always
record the restore time and confirm the domain has been returned to the intended
build afterward.

**Link:** `test-report.md` step 7 (rollback interruption),
`operations/runbooks/website.md` rollback command,
`operations/deployments/production.md` rollback target
