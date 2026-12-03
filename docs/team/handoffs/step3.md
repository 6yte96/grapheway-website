---
type: handoff
step: 3
agent: QA Engineer
status: done
next: SEO Engineer
created: 2026-12-03
description: Production recovery passes P1 to P12 live, rollback was re-tested and restored, and no P0/P1 is open. SHIP.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-03T17:10:00Z
---

# Step 3: Gate the production recovery

## Goal

Adversarially verify the recovery, not a new feature: is
`https://grapheway.6yte96.me/` really on a `Ready` `4fa8940` build, do both
agent URLs serve real JSON, do the SEO and redirect surfaces still hold, does
rollback work, and is the unfixed font flake a ship blocker? Return SHIP or
NO-SHIP.

## Inputs

- `handoffs/step2.md`, `spec.md`, `brief.md`, `product.md`, `handoffs/step1.md`
- `operations/deployments/production.md`, `operations/runbooks/website.md`,
  `operations/incidents/2026-12-03-stale-production.md`
- `README.md`, `vercel.json`, `scripts/finalize-export.mjs`, `package.json`,
  `src/lib/landing-fonts.ts`
- Live requests to the domain and the deployment URL, `vercel ls`,
  `vercel alias ls`, `vercel inspect`, and the Vercel API for commit metadata
- `tests/deploy/agent-surface.test.mjs` (QA harness)

## What I did

1. Re-ran P1 to P12 from fresh, cache-busted requests. Vercel ignores the query
   string for static caching, so I also fetched the deployment URL with
   `vercel curl` and compared body hashes, `etag`, and `last-modified` to prove
   the alias is not masked by a stale CDN copy.
2. Re-derived attribution from the Vercel API, because `vercel inspect --json`
   does not expose the git SHA on CLI 68.3.0. Confirmed
   `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` is `READY`, `production`, commit
   `4fa8940`, and that the domain alias is on it, not on `gm5mzt1d9` or the
   `ERROR` `qr5it6xoa`.
3. Checked the agent surface end to end: status, content type,
   `content-disposition`, JSON parse, `.version` `0.3.2`, `.url` and
   `endpoints.manifest` on the production origin, and body equality with
   `public/.well-known/agent`.
4. Checked routes, real 404, robots, sitemap, canonical, `og:url`, `noindex`,
   `www-authenticate`, redirects and trailing slashes, and preview separation.
5. Re-ran the export contract in both directions locally (`VERCEL=1` drops the
   extensionless file; plain export keeps both).
6. Re-tested rollback live: promoted `gm5mzt1d9`, reproduced the pre-fix
   `application/octet-stream` and `.json` `404`, then promoted the recovered
   build back and re-ran P4/P5/P9/P11. The domain was on the old build for about
   20 seconds and is restored.
7. Triaged the font flake: confirmed the unguarded regex in the installed Next
   `15.5.29` loader, probed Google Fonts 45 times with the loader user agent (0
   bad; did not reproduce DevOps' 18/45), and checked the failure mode and
   rollback time.
8. Checked the working tree, scanned for secrets, and audited the README deploy
   truth against the actual Vercel projects.
9. Ran the QA harness in static, live, local-export, and Vercel-export modes.

## Decisions

1. **SHIP.** No open P0 or P1. The P1 defect (wrong agent MIME) is fixed and
   covered by a regression test that fails on the pre-fix state.
2. **The font flake is P2, not a ship blocker.** The spec allows one clean
   retry, the retry succeeded, the alias never moves on failure, and rollback is
   3 to 4 seconds. It is a release-pipeline reliability defect with a
   workaround, so it is a documented follow-up for Frontend Designer.
3. **Rollback is a promote, and it was re-proven, not trusted.** The recorded
   command matches the actual previous `Ready` deployment. The round trip was
   run and restored; the ~20 second pre-fix window is disclosed.
4. **No product code, no `vercel.json`, no `README.md` edits.** Findings are
   tickets. The README inaccuracies are P2 and go to the docs commit owner.
5. **The trailing-slash 404 is P3.** The canonical agent URLs work; this is an
   edge form, not a release blocker.
6. **The deployment is from committed `4fa8940`, not the dirty tree.** The
   working tree has only README and team docs; no product code changed, and no
   secret is present.

## Evidence

Full raw output is in [test-report.md](../test-report.md). The short form:

```
$ curl -sSI https://grapheway.6yte96.me/.well-known/agent
HTTP/2 200
content-disposition: inline; filename="agent.json"
content-type: application/json; charset=utf-8

$ curl -sSI https://grapheway.6yte96.me/.well-known/agent.json
HTTP/2 200
content-type: application/json; charset=utf-8

$ sha256sum (both URLs, public file)
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  (x3)
```

Attribution (Vercel API):

```
deployment                         state    target      commit     created
dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt   READY    production  4fa8940    2026-12-03T07:28:30Z
dpl_DZhJN1A9wndxWPsdPd3rGTQjqCbk   ERROR    production  4fa8940    2026-12-03T06:53:06Z
dpl_DQbqXb658QLGLrZhHyeyn9LAD64K   READY    production  0e3a2a6    2026-12-03T06:41:17Z
```

Routes, crawlers, canonicals:

```
7/7 routes 200; /nope-404-check-qa/ 404
robots: 200 text/plain; Allow: /; Sitemap: https://grapheway.6yte96.me/sitemap.xml
sitemap: 200 application/xml; 40 locs; 0 non-production
home: canonical + og:url on the production origin; 0 noindex
/agents.json /llms.txt /version.json: 200 with the right types; version 0.3.2
```

Redirects: `/docs` and `/blog/<slug>` `308` one hop to the same host, then
`200`. No loop, no wrong host, no directory listing.

Preview separation: preview returns `302` to SSO, `Disallow: /`, `noindex`;
production is public, `Allow: /`, `index, follow`.

Rollback:

```
promote gm5mzt1d9  -> 3s;  agent: application/octet-stream;  agent.json: 404
promote jj5798aeq  -> 4s;  agent: application/json;          agent.json: 200
```

Harness:

```
node --test tests/deploy/                                pass 7,  fail 0
BASE_URL=https://grapheway.6yte96.me node --test ...     pass 18, fail 0
LOCAL_EXPORT=1 ...                                       pass 7,  fail 0
VERCEL_EXPORT=1 ...                                      pass 7,  fail 0
REPO_DIR=<worktree at 0e3a2a6> node --test ...           pass 3,  fail 3  (regression proof)
```

Font probe: `TOTAL bad: 0/45` today; DevOps recorded `18/45`. The loader regex
is unguarded in Next `15.5.29`; the failure is intermittent, not deterministic.

## Files changed

- `test-report.md` (new): verdict, exact checks, raw output, findings.
- `bugs/font-build-flake.md` (new, P2).
- `bugs/readme-clean-clone-deploy.md` (new, P2).
- `bugs/agent-trailing-slash-404.md` (new, P3).
- `bugs.md`: linked the three tickets.
- `index.md`: linked the test report.
- `handoffs/step3.md` (this file), `handoffs.md`, `log.md`.
- `tests/deploy/agent-surface.test.mjs` (QA harness; created earlier in this
  step, run in all four modes).

No product code, no `README.md`, no `vercel.json`, no deployment config.

## Open questions

1. **Who commits the README and `docs/`?** They are untracked, so the README
   link to the deployment record is broken on GitHub until they land. The
   deployment is from committed `4fa8940`, so this is a docs task, not a deploy.
2. **Is the font flake worth a P1?** I rated it P2 because the live site and the
   alias are unaffected and the workaround is one command. If the team treats
   release-pipeline reliability as P1, the ticket can be raised without changing
   this verdict.
3. **Should `grapheway-website` be deleted or renamed?** Still a founder call;
   it is Git-less and preview-only, and the README clean-clone bug makes it a
   live misdirection risk.

## Risks

- The font flake can fail the next production build. Contained: the alias does
  not move and rollback is fast. Self-host fonts before the next release.
- The README and team docs are uncommitted; the docs link 404s until committed.
- No uptime monitor exists; a wrong agent surface can be live without an alert.
- Two Vercel projects remain; the local `.vercel` link is correct, but a clean
  clone is not.

## Next agent

**SEO Engineer.** The recovery touched the surfaces you audit: robots, sitemap,
canonical, `og:url`, indexability, redirects, and the agent card. Re-run the
production SEO audit against the recovered build, confirm the preview separation
still holds, and close the indexing loop. Do not re-open the MIME checks; P4 and
P5 are verified. Use `test-report.md` for the raw evidence and `bugs/` for the
open P2/P3 items.
