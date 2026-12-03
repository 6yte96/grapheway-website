---
type: runbook
created: 2026-12-03
description: Deploy, verify, roll back, and diagnose the grapheway website on Vercel.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T12:45:00Z
---

# Runbook: grapheway website

## Surface

- One Vercel project owns the domain: `grapheway`.
- Preview-only project: `grapheway-website`. No domain, not a deploy target.
- Static export served from `out/`. No server, no database, no cron.
- Observability is the Vercel deployment list plus the agent-surface checks. No
  external uptime monitor exists. A monitor on `/.well-known/agent` (status +
  content-type) is the obvious next step and is out of scope for the recovery
  slice.

## Deploy

Production is built from Git on `main`.

``` sh
git push origin main
npx vercel ls grapheway      # wait for Ready / Production
```

Rebuild a commit without a new push (environmental failure recovery):

``` sh
npx vercel redeploy <failed-production-deployment-url> --environment production
```

Do not `vercel deploy --prod` from a dirty tree. The CLI uploads the working
directory and the deployment stops corresponding to a commit.

## Verify

``` sh
D=https://grapheway.6yte96.me
curl -sI "$D/.well-known/agent" | grep -Ei 'HTTP/|content-type'
curl -sI "$D/.well-known/agent.json" | grep -Ei 'HTTP/|content-type'
curl -s "$D/.well-known/agent" | sha256sum
curl -s "$D/.well-known/agent.json" | sha256sum
sha256sum public/.well-known/agent
```

Pass: both `200`, both `application/json; charset=utf-8`, all three hashes
equal. A failed build never moves the alias. A `Ready` build with the wrong
content type is worse than no deploy.

## Diagnose a failed build

1. `vercel inspect <deployment-url> --logs`.

2. `next/font` + `TypeError: Cannot read properties of null (reading '1')` at
   `google/loader.js:122` means Google Fonts returned a legacy
   `https://fonts.gstatic.com/l/font?kit=...` URL. The loader regex expects a
   `.woff2` file extension. Node version is irrelevant.

3. Confirm the cause, not the symptom:

   ``` sh
   UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36'
   curl -s -A "$UA" 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap' \
     | grep -o 'src: url([^)]*)'
   ```

   Repeat a few times. Repeated `fonts.gstatic.com/l/font?kit=` responses mean a
   retry may fail again.

4. One clean retry is allowed:
   `vercel redeploy <failed-url> --environment production`.

5. If it fails again, do not gamble. The fix is to self-host the three families
   in `src/lib/landing-fonts.ts` (`next/font/local` or equivalent) with no face,
   weight, or size change. That is frontend code and needs the Frontend
   Designer; production stays on the last `Ready` deployment meanwhile.

## Rollback

``` sh
npx vercel ls grapheway                     # previous Ready Production deployment
npx vercel promote <previous-deployment-url>
```

Alias moves in seconds, no rebuild. Then re-run the verify checks. Escalate to
the incident record if the previous deployment also fails P4 or P5.

## Incidents

Record them under `operations/incidents/<date>-<slug>.md` with impact, timeline,
root cause, resolution, and follow-ups, then link from `operations.md`.
