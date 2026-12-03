---
type: handoff
step: 2
agent: DevOps Engineer
status: done
next: QA Engineer
created: 2026-12-03
description: Production is on a Ready cold build of 4fa8940, P1 to P12 pass, and rollback was tested in both directions; the font fetch flake is diagnosed and still unfixed.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T12:50:00Z
---

# Step 2: Recover production

## Goal

Put `https://grapheway.6yte96.me/` on the intended `4fa8940` build, prove
`/.well-known/agent` and `/.well-known/agent.json` serve real JSON, make the
deploy path unambiguous, and prove a one-command rollback. Slice approved by the
founder, including the production deploy. No product code, no copy, no design,
no route, no domain change.

## Inputs

- `docs/team/handoffs/step1.md`, `docs/team/spec.md`, `docs/team/brief.md`,
  `docs/team/product.md`
- `README.md`, `vercel.json`, `scripts/finalize-export.mjs`,
  `src/lib/landing-fonts.ts`, `package.json`, `.vercel/project.json`
- `vercel inspect <deployment> --logs` for the failed and the successful builds
- `vercel project inspect` for `grapheway` and `grapheway-website`
- Live requests to `https://grapheway.6yte96.me/`

## What I did

1. **Diagnosed before changing anything.** Read the failed build log, compared
   it with the successful preview log, and checked the runtime on both projects.
   The failure is not a Node problem and not a bad commit: Google Fonts
   sometimes answers with a legacy `https://fonts.gstatic.com/l/font?kit=...`
   URL, and Next 15.5.29's Google-font loader assumes a file extension:
   `/\.(woff|woff2|eot|ttf|otf)$/.exec(url)[1]` with no null check. I reproduced
   the bad CSS from outside Vercel, 18 of 45 fetches across the three families.
   The preview project looked healthy partly because it restored a build cache
   (the loader may not have re-run); production had no cache and did a cold
   build.
2. **Proved the export contract before deploying.** Ran a `VERCEL=1`
   `VERCEL_ENV=production` build in the repo at `4fa8940` and got
   `out/.well-known/agent.json` with no `out/.well-known/agent`, plus the
   `finalize-export.mjs` line. A non-Vercel export still has both files.
3. **One clean retry, exactly as the spec allows.** Redeployed the failed
   `4fa8940` deployment in the production environment rather than pushing a new
   commit, so the deployment stays attributed to `4fa8940`:
   `vercel redeploy https://grapheway-qr5it6xoa-... --environment production`.
   It built cold ("Skipping build cache, deployment was triggered without
   cache"), `Ready` in 36s, and moved the alias.
4. **Preview-first was already satisfied and is now explicit.** The same commit
   built `Ready` on the preview project (`grapheway-website-m7gt7afhs`) with the
   right MIME, and the local cold export proved P3 before production moved.
5. **Verified, then tested rollback both ways.** Promoted the previous `Ready`
   deployment (`gm5mzt1d9`, `0e3a2a6`), watched the two defects come back, then
   promoted the recovered deployment back and watched P4/P5 recover. The alias
   is the only thing that moved.
6. **Reconciled the deploy path.** Rewrote the README Deploy section around the
   canonical `grapheway` project, documented git deploy, `vercel redeploy`,
   preview, verification and rollback, and recorded the font flake. Relinked
   `.vercel` from `grapheway-website` to `grapheway`. Wrote the deployment
   record, the runbook, and the incident record.
7. **Ran P1 to P12 against production** and pasted the raw output below.

## Decisions

1. **Retry the failed deployment, do not create a commit.** A new commit would
   satisfy "green build" while failing P1's attribution requirement. Redeploy of
   the failed deployment keeps the SHA and rebuilds cold.
2. **Treat the font failure as environmental but recurring, not as transient.**
   Reproducing the legacy CSS 18/45 times means a green retry does not remove
   the defect. The deterministic fix is self-hosting the three families
   (`next/font/local`), which is `src/lib/landing-fonts.ts` and therefore
   frontend code. I did not edit it. It is a follow-up, not a reason to leave
   production broken.
3. **No Node pin.** Both projects run Node 26.x; the failing line is a regex,
   and the reference environment for reproduction was a normal machine. Pinning
   Node would be a change without evidence.
4. **No `vercel.json` change.** P4, P5, P9, P10 and P12 all pass with the file
   as committed, which is what "do not edit unless a check proves it wrong"
   asked for. `/sitemap.xml` now returns `application/xml; charset=utf-8`, so
   the declared header does take effect on the new build (this closes open
   question 4 from step 1).
5. **Production is the only environment; preview is staging.** A static export
   has no separate staging host. Preview deployments are protected, which is
   exactly the staging behaviour we want, and production is checked on the
   domain.
6. **Keep `grapheway-website` for now.** Do not delete or rename without founder
   approval. It is documented as not a deploy target, and `.vercel` now points
   at `grapheway` so a future CLI deploy cannot silently target the preview
   project.
7. **Rollback is promote, not redeploy.** Proven: 4s to the previous build, 3s
   back, no rebuild, no cache question.

## Evidence

### Root cause: the failed build is a font loader bug hit by a Google response variant

```
$ vercel inspect https://grapheway-qr5it6xoa-usmani391s-projects.vercel.app --logs
2026-12-03T06:53:07.256Z  Cloning github.com/6yte96/grapheway-website (Branch: main, Commit: 4fa8940)
2026-12-03T06:53:07.258Z  Previous build caches not available.
2026-12-03T06:53:21.801Z  Failed to compile.
2026-12-03T06:53:21.802Z  src/lib/landing-fonts.ts
2026-12-03T06:53:21.802Z  An error occurred in `next/font`.
2026-12-03T06:53:21.802Z  TypeError: Cannot read properties of null (reading '1')
2026-12-03T06:53:21.802Z  at /vercel/path0/node_modules/next/dist/compiled/@next/font/dist/google/loader.js:122:78
```

The successful preview build of the same commit, four minutes earlier:

```
$ vercel inspect https://grapheway-website-m7gt7afhs-usmani391s-projects.vercel.app --logs
2026-12-03T06:50:02.887Z  Retrieving list of deployment files...
2026-12-03T06:50:04.135Z  Restored build cache from previous deployment (...)
2026-12-03T06:50:20.892Z  ✓ Compiled successfully in 10.1s
```

Node is not the variable:

```
$ vercel project ls
grapheway           ...  26.x
grapheway-website   ...  26.x
```

Repeated Google Fonts fetch with the loader's own user agent:

```
$ node probe.mjs   # three families x 15 requests, same UA as fetch-resource.js
{ total: 45, bad: 18 }
BAD-EXT Instrument+Sans:wght@400;500;600 => https://fonts.gstatic.com/l/font?kit=pxi1ypc9vsFDmUG...&skey=...&v=v4
```

That URL has no `.woff2`, so `exec(url)` returns `null` and `[1]` throws — the
exact stack trace above.

### P3: the production export drops the extensionless file

```
$ VERCEL=1 VERCEL_ENV=production bun run build
version: v0.3.2 from src/data/release.json
release check: npm matches release.json (0.3.2)
sitemap: 40 URLs
...
export: removed extensionless agent for the Vercel rewrite

$ ls out/.well-known/
agent.json
```

Before that build, a local non-Vercel export had both `agent` and `agent.json`,
so the `finalize-export.mjs` contract is unchanged.

### Deploy: cold build of the same commit, retry succeeded

```
$ vercel redeploy https://grapheway-qr5it6xoa-usmani391s-projects.vercel.app --environment production
  Inspect         https://vercel.com/usmani391s-projects/grapheway/8uQboHX1FjB4dUq8XH4keR5ncfFt
  Production      https://grapheway-jj5798aeq-usmani391s-projects.vercel.app
▲ Aliased         https://grapheway.6yte96.me
✓ Ready in 45s

$ vercel inspect https://grapheway-jj5798aeq-usmani391s-projects.vercel.app --logs
2026-12-03T07:28:31.220Z  Cloning github.com/6yte96/grapheway-website (Branch: main, Commit: 4fa8940)
2026-12-03T07:28:31.221Z  Skipping build cache, deployment was triggered without cache.
2026-12-03T07:29:06.604Z  export: removed extensionless agent for the Vercel rewrite
2026-12-03T07:29:06.801Z  Build Completed in /vercel/output [33s]
status  ● Ready
```

### P1: a Ready production deployment of 4fa8940, newer than the Error one

```
$ vercel ls grapheway
  Age   Deployment                                                        Status   Environment   Duration
  6m    https://grapheway-jj5798aeq-usmani391s-projects.vercel.app         ● Ready  Production    36s
  41m   https://grapheway-qr5it6xoa-usmani391s-projects.vercel.app         ● Error  Production    15s
  53m   https://grapheway-gm5mzt1d9-usmani391s-projects.vercel.app         ● Ready  Production    39s

$ curl -s -H "Authorization: Bearer $TOK" "https://api.vercel.com/v6/deployments?projectId=prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3&limit=4&target=production"
dpl_8uQboHX1  READY  production  4fa8940  main  2026-12-03T07:28:30.033Z
dpl_DZhJN1A9  ERROR  production  4fa8940  main  2026-12-03T06:53:06.548Z
dpl_DQbqXb65  READY  production  0e3a2a6  main  2026-12-03T06:41:17.770Z
```

### P2: the custom domain is on the new deployment

```
$ vercel alias ls
  grapheway-jj5798aeq-usmani391s-projects.vercel.app   grapheway.6yte96.me   ...
  grapheway-jj5798aeq-usmani391s-projects.vercel.app   grapheway.vercel.app  ...

$ curl -sI https://grapheway.6yte96.me/ | grep -i x-vercel-id
x-vercel-id: sin1::j8kq2-1796283075827-67bcdd37bf23
```

`vercel inspect` on `dpl_8uQboHX1` lists `https://grapheway.6yte96.me` under its
aliases.

### P4 and P5: the headline fix

```
$ curl -sI https://grapheway.6yte96.me/.well-known/agent
HTTP/2 200
content-disposition: inline; filename="agent.json"
content-type: application/json; charset=utf-8
cache-control: public, max-age=0, must-revalidate
x-vercel-id: sin1::rnpxg-1796283027648-faaa742dd2b5

$ curl -sI https://grapheway.6yte96.me/.well-known/agent.json
HTTP/2 200
content-type: application/json; charset=utf-8
cache-control: public, max-age=0, must-revalidate
```

No `content-disposition: attachment`.

### P6: one body, three identical hashes

```
$ curl -s .../.well-known/agent      | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  -
$ curl -s .../.well-known/agent.json | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  -
$ sha256sum public/.well-known/agent
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  public/.well-known/agent
```

### P7: the card matches the release

```
version: 0.3.2
url: https://grapheway.6yte96.me/
endpoints.manifest: https://grapheway.6yte96.me/agents.json
release.json: 0.3.2
```

### P8: routes

```
/                  200
/docs/             200
/setup/            200
/readiness/        200
/adopters/         200
/releases/         200
/blog/             200
/nope-404-check/   404
```

### P9: robots

```
status=200 content-type=text/plain; charset=utf-8
$ grep -c 'Disallow: /$' robots.txt
0
Allow: /

Sitemap: https://grapheway.6yte96.me/sitemap.xml
```

### P10: sitemap

```
status=200 content-type=application/xml; charset=utf-8
loc count: 40
non-production locs: 0
```

### P11: canonical, og:url, indexable

```
<meta name="robots" content="index, follow"/>
<link rel="canonical" href="https://grapheway.6yte96.me/"/>
<meta property="og:url" content="https://grapheway.6yte96.me/"/>
noindex occurrences: 0
```

### P12: the other agent surfaces

```
/agents.json   status=200 content-type=application/json; charset=utf-8 {"name":"Grapheway","version":"0.3.2",...}
/llms.txt      status=200 content-type=text/plain; charset=utf-8 # Grapheway
/version.json  status=200 content-type=application/json; charset=utf-8 {"name":"grapheway","version":"0.3.2",...}
```

### Permission-denied state: the domain is not gated

```
$ curl -sI https://grapheway.6yte96.me/
HTTP/2 200
```

No `www-authenticate`. Previews stay protected; production does not inherit it.

### Rollback, tested in both directions

```
$ vercel promote https://grapheway-gm5mzt1d9-usmani391s-projects.vercel.app --yes
> Success! grapheway was promoted to grapheway-gm5mzt1d9-... (dpl_DQbqXb658QLGLrZhHyeyn9LAD64K) [4s]

$ curl -sI .../.well-known/agent | grep content-type
content-type: application/octet-stream        <- the old defect, reproduced on purpose
$ curl -so /dev/null -w '%{http_code}' .../.well-known/agent.json
404

$ vercel promote https://grapheway-jj5798aeq-usmani391s-projects.vercel.app --yes
> Success! grapheway was promoted to grapheway-jj5798aeq-... (dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt) [3s]

$ curl -sI .../.well-known/agent | grep content-type
content-type: application/json; charset=utf-8
$ curl -sI .../.well-known/agent.json | grep HTTP/
HTTP/2 200
```

### Deploy path reconciled

```
$ cat .vercel/project.json
{"projectId":"prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3","orgId":"team_sudpISBDK0K8nMZ2Vp5IdexK","projectName":"grapheway"}
```

Was `projectName":"grapheway-website"` before this step. `vercel link` also
wrote a local `.env.local` OIDC token; I deleted it and confirmed
`.env`/`.env.*` are already ignored, so the token never entered the deployment
or a commit.

## Files changed

- `README.md`: Deploy section rewritten (canonical project, git deploy,
  redeploy, preview, verification, rollback, font build risk); old-monorepo
  sentence removed.
- `docs/team/operations/deployments/production.md`: deployment record, current
  and previous, rollback command.
- `docs/team/operations/runbooks/website.md`: deploy, verify, roll back,
  incident procedure, font diagnosis.
- `docs/team/operations/incidents/2026-12-03-stale-production.md`: timeline,
  impact, root cause, follow-ups.
- `docs/team/operations.md`: linked the three documents.
- `docs/team/handoffs/step2.md` (this file), `docs/team/handoffs.md`,
  `docs/team/log.md`.
- `.vercel/project.json` (gitignored, local link only): now `grapheway`.

No product code, no `vercel.json`, no `next.config.ts`, no fonts, no copy, no
routes, no domain or DNS change. No deployment config changed.

## Open questions

1. **The font flake is diagnosed but not fixed.** Self-hosting the three
   families in `src/lib/landing-fonts.ts` removes the build-time network
   dependency and the failure for good. That is frontend code, outside this
   slice; it needs Frontend Designer and a visual diff check that no family,
   weight, or size changed. Recommend scheduling it as its own step before the
   next release. A single redeploy currently clears it.
2. **`grapheway-website` still exists.** It has no domain and is documented as
   not a deploy target, but it can still confuse. Proposed: delete it (or rename
   to `grapheway-preview`). Needs founder approval; I did not touch it.
3. **No uptime monitor exists.** The domain was "up" while the agent surface was
   wrong for ~35 minutes. An external check on `/.well-known/agent` asserting
   `200` plus `application/json` would have caught it. Out of scope here, worth
   a follow-up step.
4. **`vercel promote` does not re-run P1.** After the rollback round-trip the
   `Ready` deployment of `4fa8940` is back on the alias, but the next person to
   promote must re-check P4/P5 rather than assume. The runbook says so; QA
   should confirm it in the gate.
5. **The README fix is uncommitted on purpose.** Committing and pushing it
   starts a new production build from a new commit, which would break P1's
   attribution to `4fa8940` and expose the build to the unfixed font flake.
   `6yte96` should commit it with the team docs once QA has gated the recovery,
   or as part of the font follow-up step.

## Risks

- **Green build, same latent bug.** The retry passed on a cold build, but the
  Google response variant that broke the first build recurs. Until fonts are
  self-hosted, any production build has a real chance of failing. Blast radius
  is contained: a failed build never moves the alias, and rollback is 3 to 4
  seconds, both proven.
- **Deploying from a dirty tree.** The CLI uploads the working directory. The
  README now says git is the production path and the CLI is preview-only or
  exact-commit redeploy. The untracked `docs/` and `AGENTS.md` were not deployed
  by this step because the production build came from the GitHub commit.
- **Two Vercel projects.** `grapheway-website` is Git-less and preview-only, but
  a future `vercel deploy --prod` from the old link would have gone to the wrong
  place. The link is moved; the project still exists pending founder approval.
- **Rollback target ages.** `gm5mzt1d9` (`0e3a2a6`) is the tested target today;
  after the next production deploy it becomes the new deployment. Update
  `operations/deployments/production.md` on every deploy or the recorded
  rollback becomes wrong.

## Next agent

**QA Engineer.** Gate the recovery, not a new feature.

1. Re-run P1 to P12 against `https://grapheway.6yte96.me/` from a fresh request
   and compare with the Evidence above. P4, P5, P9, P11 are the non-negotiables.
2. Confirm the deployment attribution yourself: `vercel ls grapheway` plus
   `vercel inspect ... --json`.
3. Confirm the rollback command in `operations/runbooks/website.md` matches the
   deployment recorded in `operations/deployments/production.md`.
4. Decide whether the unfixed font flake blocks ship, or is a documented
   follow-up step for Frontend Designer. My read: it does not block this
   recovery, because the failure mode is contained and proven, but it must not
   be forgotten before the next release.
