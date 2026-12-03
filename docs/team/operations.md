---
type: hub
description: Production operations, including deployments, runbooks, incidents, and rollback records.
generated:
  by: human:founder
  at: 2026-12-02T00:00:00Z
---

# Operations

One project, one production surface.

## Deployments

- [Production](operations/deployments/production.md): current `Ready`
  deployment, commit, rollback target, and the promote command.

## Runbooks

- [Website](operations/runbooks/website.md): deploy, verify, roll back, and
  diagnose a `next/font` build failure.

## Incidents

- [2026-12-03 stale
  production](operations/incidents/2026-12-03-stale-production.md): domain
  served a pre-`4fa8940` build with the wrong agent MIME for ~35 minutes.
