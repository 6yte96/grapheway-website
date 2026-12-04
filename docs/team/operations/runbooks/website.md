---
type: runbook
created: 2026-12-03
description: Deploy, verify, roll back, and diagnose the grapheway website on Vercel.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-04T05:05:00Z
---

# Runbook: grapheway website

## Surface

- One Vercel project owns the domain: `grapheway`.
- Preview-only project: `grapheway-website`. No domain, not a deploy target, and
  analytics is not enabled there.
- Static export served from `out/`. No server, no database, no cron.
- Production serves Vercel Web Analytics and Speed Insights from
  `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`, both
  same-origin. The components render only when `VERCEL_ENV=production`, so
  preview and local builds send nothing.
- Observability is the Vercel deployment list plus the agent-surface and script
  checks. No external uptime monitor exists. A monitor on `/.well-known/agent`
  (status + content-type) is the obvious next step and is out of scope for this
  slice.

## Deploy

Production is built from Git on `main`.

``` sh
bun run type-check
bun run build                # 44 pages, 41 sitemap URLs, release check 0.4.0
node --test tests/deploy/    # static gate before the push
git push origin main
npx vercel ls grapheway      # wait for Ready / Production
```

Do not gate on a local `bun run build` alone: it rewrites `public/version.json`,
`public/agents.json`, `public/.well-known/agent`, `.well-known/agent.json` and
`public/sitemap.xml` from `src/data/release.json`. Commit the regenerated files
with the release, or the committed version surfaces drift from the build.

The GitHub repository rejects pushes whose author address is private (`GH007`).
This repo commits as `byte96 <6yte96@users.noreply.github.com>`; keep
`git config --local user.email` at that value.

The build has no Google Fonts network dependency: `src/lib/landing-fonts.ts`
uses `next/font/local` and `src/lib/fonts/`. A build failure is no longer
expected to be a font flake.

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

Analytics surface:

``` sh
for p in /_vercel/insights/script.js /_vercel/speed-insights/script.js; do
  curl -sS -o /dev/null -w "$p %{http_code} %{content_type} %{size_download}\n" "$D$p"
done
curl -sSI "$D/" | grep -i '^set-cookie' || echo "no set-cookie"
```

Pass: both scripts `200`, a JavaScript content type, more than 1000 bytes, and
no `set-cookie` on `/` or either script. These paths are Vercel-owned and exist
on a production deployment even before the first visit; they do not prove that
data arrived. Dashboard data (A7, A8) is read separately.

Version and release surface:

``` sh
for p in /version.json /agents.json /.well-known/agent /.well-known/agent.json; do
  curl -sS "$D$p" | python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])'
done
curl -sS "$D/releases/"   | grep -c '/releases/0\.4\.0/'
curl -sS "$D/sitemap.xml" | grep -o '<loc>' | wc -l
```

Pass: all four report the released version, the release row links the release
page, the sitemap count matches the build. Cross-check `src/data/release.json`.

`LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs` only reads the
local `out/` tree, so after a deploy run it against the live bytes through a
mirror: copy `out/` to a scratch repo, overwrite `releases/0.4.0/index.html`,
`releases/index.html`, `sitemap.xml` and the version files with `curl` from the
domain, then run with `REPO_DIR=<scratch> OUT_DIR=out LIVE_TRUTH=1`.

## A path segment with a dot loses its trailing slash

`/releases/0.4.0/` returns `308` to `/releases/0.4.0` even though
`trailingSlash: true` is set in both `vercel.json` and `next.config.ts`. Vercel
reads `0.4.0` as a file name with the extension `.0` and strips the slash before
the static handler. `/sitemap.xml/` and `/version.json/` behave the same way.
The slashless path serves the page with `200`.

Consequence: a page whose route ends in a dotted segment cannot use the site's
trailing-slash canonical form. After any release-page deploy, check

``` sh
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' "$D/releases/<version>/"
```

`308` means the canonical URL redirects. Open the URL-form decision in
`bugs/release-url-trailing-slash-308.md` rather than hot-fixing `vercel.json`
during a release. Do not roll back for this: the predecessor serves the older
site version, which is the P1 truth drift the release fixes.

## Diagnose a failed build

1. `vercel inspect <deployment-url> --logs`.
2. `next/font` + `TypeError: Cannot read properties of null (reading '1')` at
   `google/loader.js:122` is the retired failure mode. It meant Google Fonts
   returned a legacy `https://fonts.gstatic.com/l/font?kit=...` URL. The fonts
   are now self-hosted, so this error means `next/font/google` was reintroduced.
   Check `grep -R "next/font/google" src/`; the fix is to go back to
   `next/font/local` with the files in `src/lib/fonts/`.
3. A missing or corrupt woff2 now fails the local build, not production, because
   the files are in the repo. Confirm with `bun run build` before pushing.
4. Only after the cause is known, one clean retry is allowed:
   `vercel redeploy <failed-url> --environment production`. Do not retry an
   unknown failure more than once.

## Rollback

``` sh
npx vercel ls grapheway                     # previous Ready Production deployment
npx vercel promote <previous-deployment-url>
```

Alias moves in seconds, no rebuild. Then re-run the agent checks and the two
`_vercel` script checks. Rolling back to a build without the analytics
components stops the script requests; historical dashboard data stays. Escalate
to the incident record if the previous deployment also fails P4 or P5.

## Incidents

Record them under `operations/incidents/<date>-<slug>.md` with impact, timeline,
root cause, resolution, and follow-ups, then link from `operations.md`.
