---
type: reference
description: QA release gate for the production recovery. P1 to P12 re-run live from fresh requests, rollback re-tested, and the font flake triaged. Verdict SHIP.
created: 2026-12-03
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-03T17:05:00Z
---

# Test report: recover production (step 3)

## Verdict

**SHIP.** No open P0 or P1. The recovery is live and correct: production
`https://grapheway.6yte96.me/` is a `Ready` cold build of `4fa8940`
(`dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt`), both agent URLs return `200`
`application/json; charset=utf-8`, and all P1 to P12 checks pass from fresh,
cache-busted requests. Rollback was re-tested live in both directions and the
recovered build was restored.

Open defects are P2 and P3, documented as [font build
flake](bugs/font-build-flake.md), [README clean-clone
deploy](bugs/readme-clean-clone-deploy.md), and [agent trailing-slash
404](bugs/agent-trailing-slash-404.md). None is user-facing, none is a
regression from this slice, and none is a release blocker for this recovery.

## Scope and method

- Gate the production recovery, not a new feature. Re-ran P1 to P12 from the
  spec (`spec.md`) against the live domain, then checked attribution, caching,
  redirects, preview separation, rollback, working tree, secrets, and docs.
- Every live request used a unique query string plus `cache-control: no-cache`
  and `pragma: no-cache`. Vercel static assets ignore the query string for
  caching, so `age` stays high; this was handled by also fetching the deployment
  URL with `vercel curl` and comparing `last-modified`, `etag`, and body hashes.
  That is the cache-masking check.
- Tools: `vercel` CLI 68.3.0 (auth `usmani391`), `curl` 8.x, Node 26.13.1, Bun
  1.4.4. All timestamps UTC.

## Non-waivable checks (spec primary)

| Check | Requirement                                                                      | Result                        |
| ----- | -------------------------------------------------------------------------------- | ----------------------------- |
| P4    | `/.well-known/agent` is `200` `application/json; charset=utf-8`, no `attachment` | **PASS**                      |
| P5    | `/.well-known/agent.json` is `200` with the same type                            | **PASS**                      |
| P6    | both bodies equal each other and `public/.well-known/agent`                      | **PASS**, all `452ff0d2…5045` |
| P1    | `Ready` production deployment of `4fa8940`, newer than the `Error` one           | **PASS**                      |
| P2    | the custom domain points at that deployment                                      | **PASS**                      |
| P3    | Vercel export drops the extensionless file; local export keeps both              | **PASS**, both directions     |

Raw output:

```
$ curl -sSI https://grapheway.6yte96.me/.well-known/agent
HTTP/2 200
content-disposition: inline; filename="agent.json"
content-type: application/json; charset=utf-8
cache-control: public, max-age=0, must-revalidate
last-modified: Thu, 03 Dec 2026 07:30:28 GMT
x-vercel-cache: HIT

$ curl -sSI https://grapheway.6yte96.me/.well-known/agent.json
HTTP/2 200
content-type: application/json; charset=utf-8
content-disposition: inline; filename="agent.json"

$ curl -sS .../.well-known/agent      | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  -
$ curl -sS .../.well-known/agent.json | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  -
$ sha256sum public/.well-known/agent
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  public/.well-known/agent
```

`content-disposition: inline` is present on both, which is allowed; the spec
only forbids `attachment`. `content-length` is `1220` on both.

### P1 and P2: attribution

`vercel inspect --json` does not expose the git SHA on this CLI version, so the
SHA was read from the Vercel API (`/v13/deployments/<id>`), which is the
authoritative record.

```
deployment                         state    target      commit     created
dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt   READY    production  4fa8940    2026-12-03T07:28:30Z
dpl_DZhJN1A9wndxWPsdPd3rGTQjqCbk   ERROR    production  4fa8940    2026-12-03T06:53:06Z
dpl_DQbqXb658QLGLrZhHyeyn9LAD64K   READY    production  0e3a2a6    2026-12-03T06:41:17Z
```

`dpl_8uQboHX1` is `READY`, `production`, commit
`4fa894037aad6fc645792c4ce2aec49fc93f95da`, created after the `ERROR`
deployment. Its aliases include `grapheway.6yte96.me`:

```
aliases: ['grapheway.6yte96.me', 'grapheway.vercel.app',
          'grapheway-usmani391s-projects.vercel.app',
          'grapheway-git-main-usmani391s-projects.vercel.app']
aliasAssigned: True
```

The `ERROR` deployment has `aliasAssigned: False` and never held
`grapheway.6yte96.me`. `vercel alias ls` maps the domain to
`grapheway-jj5798aeq` (the `dpl_8uQboHX1` URL), not to `gm5mzt1d9` or
`qr5it6xoa`.

```
$ vercel alias ls
  grapheway-jj5798aeq-usmani391s-projects.vercel.app   grapheway.6yte96.me   10h
```

### Caching and propagation

The domain response was `x-vercel-cache: HIT` with `age` ~33667s, so a CDN copy
was in front. To prove the copy belongs to the new build, not a stale one:

```
$ curl -sSI https://grapheway-jj5798aeq-usmani391s-projects.vercel.app/.well-known/agent
HTTP/2 200
content-type: application/json; charset=utf-8
last-modified: Thu, 03 Dec 2026 07:30:28 GMT
x-vercel-cache: HIT

$ vercel curl https://grapheway-jj5798aeq-usmani391s-projects.vercel.app/.well-known/agent.json | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045  -
```

The deployment URL and the alias serve the same body, the same `last-modified`
(`07:30:28`, the new build), and the same `etag`
(`"b0d9c9cf035cd52f52a4557e1c44a29f"`). No stale CDN copy is masking the alias.
Note: `vercel inspect` shows `x-vercel-id: sin1::…`; no cross-region drift was
observed.

## P1 to P12

| Check                          | Result | Evidence                                    |
| ------------------------------ | ------ | ------------------------------------------- |
| P1 attribution                 | PASS   | table above                                 |
| P2 domain                      | PASS   | alias list + inspect aliases                |
| P3 export contract             | PASS   | below                                       |
| P4 agent MIME                  | PASS   | below                                       |
| P5 `.json` route               | PASS   | below                                       |
| P6 body equality               | PASS   | hashes above                                |
| P7 card self-consistency       | PASS   | `version 0.3.2`, URL and manifest on origin |
| P8 routes / 404                | PASS   | below                                       |
| P9 robots                      | PASS   | below                                       |
| P10 sitemap                    | PASS   | 40 locs, 0 foreign                          |
| P11 canonical / og / indexable | PASS   | below                                       |
| P12 other surfaces             | PASS   | below                                       |

### P3: export contract, both directions

```
$ VERCEL=1 VERCEL_ENV=production bun run build
...
export: removed extensionless agent for the Vercel rewrite
$ ls out/.well-known/
agent.json

$ bun run build
...
$ ls out/.well-known/
agent
agent.json
$ sha256sum out/.well-known/agent out/.well-known/agent.json
452ff0d2...5045  out/.well-known/agent
452ff0d2...5045  out/.well-known/agent.json
```

Both local builds succeeded on the first try. That is a data point that the font
failure is intermittent, not deterministic (see the bug ticket).

### P7: card self-consistency

```
version: 0.3.2
url: https://grapheway.6yte96.me/
endpoints.manifest: https://grapheway.6yte96.me/agents.json
release.json: 0.3.2
```

`src/data/release.json` is `0.3.2`. The served card matches.

### P8: routes and 404

```
/            200 text/html; charset=utf-8
/docs/       200 text/html; charset=utf-8
/setup/      200 text/html; charset=utf-8
/readiness/  200 text/html; charset=utf-8
/adopters/   200 text/html; charset=utf-8
/releases/   200 text/html; charset=utf-8
/blog/       200 text/html; charset=utf-8
/nope-404-check-qa/  404 text/html; charset=utf-8
```

The unknown path is a real `404` status, not a soft 404. The body is the site's
404 page (`not on the graph`), which is expected.

### P9: robots

```
HTTP/2 200
content-type: text/plain; charset=utf-8
...
User-agent: *
Allow: /
...
Sitemap: https://grapheway.6yte96.me/sitemap.xml
```

No `Disallow: /` in the production file.

### P10: sitemap

```
HTTP/2 200
content-type: application/xml; charset=utf-8
loc count: 40
non-production locs: 0
first: https://grapheway.6yte96.me/
last:  https://grapheway.6yte96.me/setup/
```

The `application/xml; charset=utf-8` header now takes effect, closing step 1
open question 4.

### P11: canonical, og:url, indexable

```
<link rel="canonical" href="https://grapheway.6yte96.me/"/>
<meta property="og:url" content="https://grapheway.6yte96.me/"/>
<meta name="robots" content="index, follow"/>
noindex occurrences: 0
```

Spot checks on `/docs/` and `/blog/` show production-origin canonicals and zero
`noindex` occurrences.

### P12: other agent surfaces

```
/agents.json   200 application/json; charset=utf-8
/llms.txt      200 text/plain; charset=utf-8
/version.json  200 application/json; charset=utf-8  {"name":"grapheway","version":"0.3.2",...}
```

## Permission-denied state and Deployment Protection

```
$ curl -sSI https://grapheway.6yte96.me/ | grep -Ei 'HTTP/|www-authenticate'
HTTP/2 200
```

No `www-authenticate`, no protection redirect. All six public routes checked
returned neither `401` nor `403`. The production domain does not inherit preview
protection.

## Redirects and trailing slashes

```
/docs                     308 -> https://grapheway.6yte96.me/docs/?cb=...
/docs/                    200
/blog                     308 -> https://grapheway.6yte96.me/blog/?cb=...
/blog/                    200
/blog/ai-agent-readiness-checklist   308 -> .../blog/ai-agent-readiness-checklist/
/blog/ai-agent-readiness-checklist/  200
/.well-known/agent        200
/.well-known/agent/       404        <- see P3 bug
/.well-known/agent.json/  200 application/json
```

All redirects are `308` to the same host, one hop, no loop, no wrong-host
redirect, no directory listing. The only inconsistency is the trailing-slash
form of the extensionless agent, filed as a P3.

## Preview separation

The preview project still behaves like staging and did not leak into production,
and production did not inherit preview behaviour.

```
$ curl -sS -o /dev/null -w '%{http_code}' https://grapheway-website-m7gt7afhs-....vercel.app/
302   (location: https://vercel.com/sso-api?...)

$ vercel curl https://grapheway-website-m7gt7afhs-....vercel.app/robots.txt
# Preview build. The production site is https://grapheway.6yte96.me/.
User-agent: *
Disallow: /

$ vercel curl https://grapheway-website-m7gt7afhs-....vercel.app/ | grep robots
<meta name="robots" content="noindex, nofollow"/>
```

Preview is protected (`302` to SSO), `Disallow: /`, and `noindex`. Production is
public, `Allow: /`, and `index, follow`.
`vercel project inspect grapheway-website` confirms
`Git Repository: Not connected`, so it is not a production deploy target.

## Rollback: re-tested live

The recorded rollback command matches the actual previous `Ready` deployment.
`operations/deployments/production.md` names `dpl_DQbqXb658QLGLrZhHyeyn9LAD64K`
(`grapheway-gm5mzt1d9`, commit `0e3a2a6`); the API confirms that deployment is
`READY`, `production`, and the immediately preceding `Ready` build. The
runbook's generic `vercel promote <previous-deployment-url>` is consistent with
the record.

I re-ran the round trip. **Disclosure:** this put the domain on the pre-fix
build for about 20 to 25 seconds (`16:57:04Z` to `16:57:28Z`), then restored it.
No user data, auth, or write path was involved.

```
### BEFORE 16:56:57Z
HTTP/2 200
content-type: application/json; charset=utf-8
agent.json=200

### PROMOTE OLD gm5mzt1d9
> Success! grapheway was promoted to grapheway-gm5mzt1d9-... (dpl_DQbqXb65...) [3s]

### AFTER PROMOTE OLD 16:57:10Z
try1: content-type: application/octet-stream      <- pre-fix defect reproduced
agent.json=404

### PROMOTE RECOVERED jj5798aeq
> Success! grapheway was promoted to grapheway-jj5798aeq-... (dpl_8uQboHX1...) [4s]

### RESTORED 16:57:28Z
try1: content-type: application/json; charset=utf-8
agent.json status: 200
hashes:
452ff0d2...5045  -
452ff0d2...5045  -
root status: 200
```

After restore, P4, P5, P9, and P11 were re-run: `200 application/json`,
`200 application/json`, `Sitemap: https://grapheway.6yte96.me/sitemap.xml`, and
the production canonical. `vercel alias ls` again maps the domain to
`grapheway-jj5798aeq`.

## Automated harness

`tests/deploy/agent-surface.test.mjs` (QA-owned) encodes the static contract and
P4 to P12 plus the permission and redirect states. Results:

```
$ node --test tests/deploy/
pass 7, fail 0, skipped 11        (static contract only)

$ BASE_URL=https://grapheway.6yte96.me node --test tests/deploy/
pass 18, fail 0, skipped 0        (static + live)

$ LOCAL_EXPORT=1 node --test tests/deploy/
pass 7, fail 0                    (local export keeps both files)

$ VERCEL_EXPORT=1 node --test tests/deploy/
pass 7, fail 0                    (VERCEL=1 export drops the extensionless file)
```

The harness is a regression test for the fixed P1 defect. It fails on the
pre-fix commit and passes on the recovered one:

```
$ REPO_DIR=/tmp/opencode/pre-fix node --test tests/deploy/   # worktree at 0e3a2a6
✖ S1 vercel.json rewrites /.well-known/agent to /.well-known/agent.json
✖ S2 vercel.json declares JSON Content-Type for /.well-known/agent
✖ S3 public/.well-known/agent and agent.json are byte-identical
ℹ pass 3, fail 3

$ node --test tests/deploy/                                  # current 4fa8940
✔ S1 ... ✔ S7
ℹ pass 7, fail 0
```

At `0e3a2a6` there is no `vercel.json`, no `public/.well-known/agent.json`, and
only the extensionless `agent` file, which is exactly the pre-fix defect. The
live pre-fix state (`application/octet-stream`, `.json` `404`) was also observed
during the rollback test above.

## Build risk: `next/font/google`

- **Confirmed present in the installed toolchain.** Next `15.5.29`,
  `node_modules/next/dist/compiled/@next/font/dist/google/loader.js`:

  ``` js
  const ext = /\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];
  ```

  No null check. A Google response with
  `https://fonts.gstatic.com/l/font?kit=...` makes `exec` return `null` and
  throws the `TypeError` seen in the failed build log.

- **Not reproduced today.** I ran the exact loader user agent
  (`Chrome/104.0.0.0`, from `fetch-resource.js`) against the three families, 15
  requests each:

  ```
  Instrument+Sans:wght@400;500;600          => bad 0/15
  Instrument+Serif:ital,wght@0,400;1,400    => bad 0/15
  JetBrains+Mono:wght@400;500               => bad 0/15
  TOTAL bad: 0/45
  ```

  I did not reproduce DevOps' `18/45`. I cite their evidence and mark the rate
  as environment/time dependent, not deterministic. Both local builds (Vercel
  and non-Vercel) also passed on the first try.

- **Failure mode is contained.** The `ERROR` deployment at `06:53` never moved
  the alias (`aliasAssigned: False`), so a failed build cannot take the site
  down. Rollback is a promote, proven at 3 to 4 seconds in this report.

- **Decision.** Not a blocker for this recovery. The spec allows one clean
  retry, the retry succeeded, and production is now on the intended build. The
  deterministic fix is a frontend change (`next/font/local`), tracked as a P2
  follow-up in [font-build-flake](bugs/font-build-flake.md).

## Working tree and secrets

```
$ git status --porcelain
 M README.md
?? .iwe/
?? .opencode/
?? AGENTS.md
?? docs/
?? tests/
```

- No product code is modified. `README.md` is the only tracked change; the rest
  is team docs, agent config, and the QA test harness. The local builds wrote
  only to gitignored `out/` and `.next/`, and `git status` was unchanged after
  both builds.
- The production deployment is from committed `4fa8940` (GitHub build), not the
  dirty tree. The dirty files were not uploaded.
- No secret found. A scan for Vercel/GitHub/OpenAI token shapes, `Bearer`
  values, and private-key blocks across `docs/`, `AGENTS.md`, `tests/`, `.iwe/`,
  `.opencode/`, and the README diff returned nothing. No `.env*` file exists in
  the repo. `.vercel/` is gitignored and untracked.

## Docs truth

- The README's production path (`git push origin main`; Vercel builds `main`
  from `6yte96/grapheway-website`) is correct and reaches the `grapheway`
  project that owns the domain. `vercel project inspect grapheway` confirms
  `Git Repository: 6yte96/grapheway-website`, `Production Branch: main`.
- Two inaccuracies, filed as
  [readme-clean-clone-deploy](bugs/readme-clean-clone-deploy.md) (P2):
  `.vercel/` is gitignored, so a clean clone has no link even though the README
  says "The `.vercel` link in this repo points at `grapheway`"; and the README
  links `docs/team/operations/deployments/production.md`, which is untracked
  today and therefore 404s on GitHub until committed. Neither affects the Git
  production path.
- `.vercel/project.json` locally is `{"projectName":"grapheway", ...}`, so a CLI
  command run from this working directory targets the right project.

## Findings

| ID                                                             | Severity | Status | Summary                                                                          |
| -------------------------------------------------------------- | -------- | ------ | -------------------------------------------------------------------------------- |
| [font-build-flake](bugs/font-build-flake.md)                   | P2       | open   | Intermittent `next/font/google` build failure; contained, workaround is redeploy |
| [readme-clean-clone-deploy](bugs/readme-clean-clone-deploy.md) | P2       | open   | README overstates the clean-clone link and links an untracked doc                |
| [agent-trailing-slash-404](bugs/agent-trailing-slash-404.md)   | P3       | open   | `/.well-known/agent/` is 404 while `.json/` is 200                               |

No P0 or P1. The P1 defect this slice exists to fix (wrong agent MIME) is fixed
and covered by a regression test.

## Residual risk

- The font flake can still fail a future production build. Blast radius is
  contained and rollback is fast, but the release step may need a redeploy until
  fonts are self-hosted.
- The README and team docs are uncommitted. Once committed, the docs link works;
  until then it is broken on GitHub.
- No external uptime monitor exists. A monitor on `/.well-known/agent` asserting
  `200` + `application/json` would catch a future alias regression.
- Two Vercel projects still exist. `grapheway-website` is Git-less and
  preview-only, but it remains a source of confusion until deleted or renamed.

## Verdict

**SHIP.** The production recovery is verified end to end. Open items are P2/P3
follow-ups, not release blockers. Rollback was re-tested and the recovered build
is live.
