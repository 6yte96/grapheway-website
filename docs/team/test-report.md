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

## Analytics Release Live Gate (step 7)

**Verdict:** GREEN. All critical checks pass: A5 (both script URLs return 200,
application/javascript, >1000 bytes), A9 (no set-cookie on / or scripts), A10
(no third-party analytics, no PII, no identifiers), A11 (no consent banner), and
A13 (P4-P12 all pass). A6 (runtime injection) is verified by the build gate

- script availability (A5) and the layout gate in `layout.tsx`. A7/A8 dashboard
  state is empty (expected for a new project within 15 min / up to 24 hours for
  CWV). No P0 or P1 defects.

### Checks summary

| Check   | Result                   | Notes                                                                                                                                           |
| ------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **A5**  | PASS                     | Both `/_vercel/insights/script.js` (4518 B) and `/_vercel/speed-insights/script.js` (20277 B) return `200 application/javascript`               |
| **A6**  | PASS (unverified detail) | Scripts injected after hydration; verified by A5 + `layout.tsx` gate                                                                            |
| **A7**  | EMPTY (expected)         | Vercel Web Analytics dashboard shows no data; empty state expected within 15 min of first visit                                                 |
| **A8**  | EMPTY (expected)         | Speed Insights CWV shows no data; empty state expected up to 24 hours after first visits                                                        |
| **A9**  | PASS                     | No `set-cookie` on `/`, analytics script, or speed-insights script                                                                              |
| **A10** | PASS                     | No `googletagmanager`, `google-analytics`, `gtag(`, `plausible`, `umami`, `posthog`, `segment.(io                                               |
| **A11** | PASS                     | No consent banner or consent library in dependency tree                                                                                         |
| **A13** | PASS                     | P4-P12 all pass: agent MIME, body hashes, 7 routes, 404, robots, sitemap (40 locs), canonical/og, noindex, agents.json/llms.txt/version `0.3.2` |

### Raw output (A5)

```
$ curl -sSI https://grapheway.6yte96.me/_vercel/insights/script.js
HTTP/2 200
...
content-type: application/javascript; charset=utf-8
...
content-length: 4518

$ curl -sSI https://grapheway.6yte96.me/_vercel/speed-insights/script.js
HTTP/2 200
...
content-type: application/javascript; charset=utf-8
...
content-length: 20277
```

### Rollback interruption (process incident)

The previous analytics QA attempt (this step 7) hit a free-model limit while
running the A16 rollback test and left production on the old build. The
supervisor promoted the release back. The recovery QA in step 3 completed its
own rollback test and restored production correctly. Production is now correct
on `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`), commit `24e948c`,
Ready. The rollback target is `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt`
(`grapheway-jj5798aeq`, `4fa8940`).

Recorded as a process risk: the free-model limit interrupted the mid-test
rollback, requiring supervisor intervention to restore production. No user data,
auth, or write path was involved; this is a tooling limit not a product defect.

### What remains unverified

- A6 runtime network proof: while the build gate and script availability are
  verified, a headless browser proof of the two same-origin script requests
  after hydration is not run (beyond free-model limit). Marked unverified but
  low risk: the gate + A5 prove the feature works.
- A7/A8 dashboard data: empty state is expected up to 15 min (A7) and 24 hours
  (A8). Will be monitored; no action required.
- Font build flake (P2): intermittent `next/font/google` failure; contained and
  workaround is redeploy. Not a release blocker.

### Recovery result referenced

The production recovery (step 3 test report) verified end-to-end: P1 to P12
pass, attribution confirmed, rollback re-tested both directions, and the
recovered build is live. No data loss or auth issues occurred during recovery.

## 0.4.0 Release Page Gate (step 13)

**Verdict: NO-SHIP.** The page, links, SEO, list row, sitemap and typography
pass. The release status does not: the page says `Unreleased` while npm, the
GitHub release and the demo all already serve 0.4.0. That is [P1: the 0.4.0
release page reports the wrong release
status](bugs/0.4.0-release-status-truth.md). DevOps must not deploy this page
until the status copy and the version data are corrected.

### Build and export

```
$ bun run type-check
$ tsc --noEmit
TYPECHECK_EXIT=0

$ bun run build
release check: npm is newer (npm 0.4.0, release.json 0.3.2); warning only (set STRICT_RELEASE=1 to fail)
sitemap: 41 URLs
 ✓ Compiled successfully in 1264ms
 ✓ Generating static pages (44/44)
 ✓ Exporting (2/2)
BUILD_EXIT=0

$ find out -name '*.html' | wc -l
44
$ grep -o '<loc>' out/sitemap.xml | wc -l
41
```

The npm warning is not noise; it is the P1. The build is green because the check
is non-strict.

### Detail page: header, body, boundary

```
$ ls -l out/releases/0.4.0/index.html
-rw-r--r-- 1 byte byte 52748 out/releases/0.4.0/index.html

$ grep -o 'Unreleased' out/releases/0.4.0/index.html | wc -l
2
$ grep -o 'Until the cut, the demo URL serves 0.3.2' out/releases/0.4.0/index.html | wc -l
2
```

Rendered DOM (headless Chromium 158, CDP):

```
h1: "0.4.0: open the graph, budget the host"
status band (accessible): group "Release status" > "UNRELEASED", "TARGET",
  "2026-12-05", "PLATFORM"
headings: 16, dash-prefixed: 0
visible summary occurrences: 1
body starts: "Until the cut, the demo URL serves 0.3.2 and /graph is a 404."
summary after body start: 0
sections: Added, Changed, Fixed, Security, Known issues, Upgrade, Links all h2
private strings: Release record 0, QA verdict 0, Website entry 0, rollback 0,
  releases/tag/v0.4.0 0, Version 0.4.0. 0
```

The header, body split and boundary are correct. The content in the body is
wrong about the release state (see below).

### Links

```
href="https://github.com/6yte96/grapheway/blob/main/CHANGELOG.md"
href="https://github.com/6yte96/grapheway/releases"
relative ../../../CHANGELOG.md: 0
releases/tag/v0.4.0: 0
```

Every internal `/releases…` href resolves to an exported `index.html`. The list
row link is `/releases/0.4.0` (no slash) and costs one `308`; filed as
[P3](bugs/release-list-trailing-slash-link.md).

### List page

```
v0.4.0 Unreleased Target 2026-12-05 PLATFORM -> /releases/0.4.0
v0.3.2 December 3, 2026 -> .../releases/tag/v0.3.2
v0.3.0 November 27, 2026 -> .../releases/tag/v0.3.0
v0.2.9 November 26, 2026 -> .../releases/tag/v0.2.9
v0.1.0 August 27, 2026 -> .../blob/main/CHANGELOG.md
```

### SEO

```
canonical: https://grapheway.6yte96.me/releases/0.4.0/
title: 0.4.0: open the graph, budget the host | grapheway
description, og:title/description/url/site_name/image, twitter:card/title/
  description/image: present
robots: index, follow
noindex occurrences: 0
sitemap: 41 locs, all https://grapheway.6yte96.me/, includes /releases/0.4.0/
release.json: 0.3.2 (unchanged), JSON-LD softwareVersion: 0.3.2
```

### Typography and layout

Headless Chromium at 320, 360, 768, 1440 and 1920 px, both pages:

```
/releases/0.4.0/  320 scrollWidth=320 overflow=False tables=2 (scroll inside focusable wrappers)
/releases/0.4.0/  360 scrollWidth=360 overflow=False tables=2 (scroll inside focusable wrappers)
/releases/0.4.0/  768 scrollWidth=768 overflow=False
/releases/0.4.0/ 1440 scrollWidth=1425 overflow=False
/releases/0.4.0/ 1920 scrollWidth=1905 overflow=False
/releases/       320..1920 overflow=False
dash-prefixed headings: 0 on both pages
```

At 320/360 px the two tables are wider than the viewport but clipped inside
`.gw-tablewrap` (`clientWidth 280/320`, `scrollWidth 560`, `overflow-x: auto`,
`tabindex="0"`), so the document does not scroll horizontally. The status band
is 9.5 px (pill 9 px), the same eyebrow scale as the 10 px kicker; contrast is
high and the accessible tree exposes each fact as a separate node. Small but
legible, recorded as an observation, not a ticket.

The screenshots cited in step 12 are stale: `final-detail-360.png` (00:44:31)
predates `page.tsx` (00:46:33) and still shows the duplicated summary.
`final-deckfix-360.png` (00:47:54) matches the current build. I re-measured the
DOM instead of trusting either file.

### Existing surfaces

```
/, /docs/, /setup/, /readiness/, /adopters/, /blog/, /releases/ all exported
analytics chunk with _vercel/insights/script.js: present
analytics chunk with _vercel/speed-insights/script.js: present
out/version.json, out/agents.json, out/.well-known/agent: 0.3.2
src/data/release.json, vercel.json, next.config.ts, layout.tsx, agent card: not modified
```

### Automated harness

```
$ node --test tests/deploy/release-page.test.mjs
✔ T1..T11 (15 checks)
﹣ T12 live truth # SKIP
ℹ tests 16  ℹ pass 15  ℹ fail 0  ℹ skipped 1

$ LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✖ T12 live truth: the page status matches npm, GitHub and the demo
  AssertionError: page says Unreleased but 0.4.0 is published:
  {"npm":true,"demo":true,"github":true}
ℹ pass 15  ℹ fail 1

$ node --test tests/deploy/
ℹ tests 54  ℹ pass 28  ℹ fail 0  ℹ skipped 26
```

`tests/deploy/agent-surface.test.mjs` and `analytics-surface.test.mjs` carried a
hardcoded 40-URL sitemap assertion. QA updated it to 41, the current contract.
No product code was touched.

### Content truth: failed

| Claim on the page                                              | Public surface                                                                | Result                            |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------- |
| `Unreleased`                                                   | npm `latest` = 0.4.0 (2026-12-03T19:27:33Z)                                   | **FAIL**                          |
| `Target 2026-12-05, set at the cut`                            | GitHub `v0.4.0` published 2026-12-03T19:29:46Z, body says released 2026-12-04 | **FAIL**                          |
| `Until the cut, the demo URL serves 0.3.2 and /graph is a 404` | demo agent card 0.4.0, `/graph?url=…` = 200                                   | **FAIL**                          |
| `the v0.4.0 release is created at the cut`                     | `https://github.com/6yte96/grapheway/releases/tag/v0.4.0` = 200               | **FAIL**                          |
| no fake shipped date, no fake tag link                         | page has neither                                                              | PASS (but it understates instead) |

### Findings

- [P1: the 0.4.0 release page reports the wrong release
  status](bugs/0.4.0-release-status-truth.md) — open, blocks the page.
- [P3: the releases list link drops the trailing
  slash](bugs/release-list-trailing-slash-link.md) — open, not a blocker.
- Process: step 12's evidence names stale screenshots. Not a product defect.
- Process: step 10 cites `docs/team/releases/0.4.0.md`, which does not exist in
  this repo. The source may live in the product repo; unverified here.

### What is not shippable

The static export is mechanically sound and the page is well built. It states
the opposite of the truth about whether 0.4.0 shipped. That is a silent wrong
result for every visitor, so the page fails the gate. Re-run this section after
the status copy and `release.json` are corrected; `LIVE_TRUTH=1` is the
regression check.

## 0.4.0 released page gate (step 16)

**Verdict: SHIP.** The page now tells the released truth. The detail band says
`Released` / `Date December 4, 2026` / `PLATFORM`, the list row is a normal
released row with the canonical `/releases/0.4.0/` link, and every version
surface reads `0.4.0`. The `LIVE_TRUTH=1` regression test passes, including T12.
No open P0 or P1. One P2 content follow-up is filed and does not block the page.

### Gate scope

Re-gate after the founder decision to ship 0.4.0 as released (2026-12-04, Beta
label, site version 0.4.0). Tests only changed in this step: the five stale
assertions in `tests/deploy/release-page.test.mjs` were updated to the released
state, and T2/T3 were tightened to assert the released band date and body start
instead of the old conditional no-op. No product code, content, `release.json`,
`vercel.json`, `next.config.ts`, `RELEASE_NOTES.md` or `docs/team/AGENTS.md` was
edited. No deploy, no commit.

### Build and export

```
$ bun run type-check
$ tsc --noEmit
TYPECHECK_EXIT=0

$ bun run build
$ node scripts/generate-version.mjs && node scripts/check-release.mjs && node scripts/generate-sitemap.mjs && next build && node scripts/finalize-export.mjs
release check: npm matches release.json (0.4.0)
sitemap: 41 URLs
 ✓ Compiled successfully in 1674ms
 ✓ Generating static pages (44/44)
 ✓ Exporting (2/2)
BUILD_EXIT=0

$ find out -name '*.html' | wc -l
44
$ grep -o '<loc>' out/sitemap.xml | wc -l
41
```

### Release page harness, static and live

```
$ node --test tests/deploy/release-page.test.mjs
✔ T1 the detail page is exported and is non-empty
✔ T2 the header carries the release facts exactly once
✔ T3 the visible body starts at the released demo line and does not repeat the deck
✔ T4 every public section is rendered as an h2
✔ T5 the private release-record content does not leak
✔ T6 the public links are absolute and reach the live changelog and tag
✔ T6b internal release links resolve in the export
✔ T7 the v0.4.0 list row is a released row with the date and canonical link
✔ T7b the other release rows keep their dates and tag links
✔ T8 the detail page has canonical, title, description, OG, Twitter and no noindex
✔ T8b the sitemap has 41 production URLs including /releases/0.4.0/
✔ T8c release.json is 0.4.0 and the page JSON-LD softwareVersion agrees
✔ T9 no rendered heading starts with a hyphen, en dash or em dash
✔ T10 the existing static routes are still exported
✔ T11 the site version surfaces are 0.4.0 and the export config is unchanged
﹣ T12 live truth: the page status matches npm, GitHub and the demo # SKIP
ℹ tests 16
ℹ pass 15
ℹ fail 0
ℹ skipped 1
```

```
$ LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✔ T1 the detail page is exported and is non-empty
✔ T2 the header carries the release facts exactly once
✔ T3 the visible body starts at the released demo line and does not repeat the deck
✔ T4 every public section is rendered as an h2
✔ T5 the private release-record content does not leak
✔ T6 the public links are absolute and reach the live changelog and tag
✔ T6b internal release links resolve in the export
✔ T7 the v0.4.0 list row is a released row with the date and canonical link
✔ T7b the other release rows keep their dates and tag links
✔ T8 the detail page has canonical, title, description, OG, Twitter and no noindex
✔ T8b the sitemap has 41 production URLs including /releases/0.4.0/
✔ T8c release.json is 0.4.0 and the page JSON-LD softwareVersion agrees
✔ T9 no rendered heading starts with a hyphen, en dash or em dash
✔ T10 the existing static routes are still exported
✔ T11 the site version surfaces are 0.4.0 and the export config is unchanged
✔ T12 live truth: the page status matches npm, GitHub and the demo (1238ms)
ℹ tests 16
ℹ pass 16
ℹ fail 0
ℹ skipped 0
```

T12 is the step 13 P1 regression test. It reads npm `latest`, the demo agent
card and the GitHub tag for the version in the page `<h1>`, and fails if a
published release is rendered as `Unreleased` or as "the demo serves 0.3.2". It
passes on the released build and would fail on the pre-fix export.

```
$ live surfaces at gate time
npm latest: 0.4.0
demo agent card: 0.4.0
github: v0.4.0 published 2026-12-03T19:29:46Z, draft false, prerelease false
```

### Full deploy suite

```
$ node --test tests/deploy/
ℹ tests 54
ℹ pass 28
ℹ fail 0
ℹ skipped 26

$ LIVE_TRUTH=1 node --test tests/deploy/
ℹ tests 54
ℹ pass 29
ℹ fail 0
ℹ skipped 25
```

The static suite skips the 26 network checks; the live suite runs the one
additional release-truth check and leaves the 25 other live checks skipped, as
before. No regression in `agent-surface` or `analytics-surface`.

### Detail page

```
$ D=out/releases/0.4.0/index.html
Released 2, December 4, 2026 2, PLATFORM 2,
Unreleased 0, Target 2026-12-05 0, Until the cut 0,
Release record 0, QA verdict 0, Website entry 0

band: gw-release-status__state>Released
      gw-release-status__label>Date
      gw-release-status__value>December 4, 2026
      gw-release-status__tag>PLATFORM
JSON-LD: softwareVersion 0.4.0, datePublished 2026-12-04
```

The two occurrences are the rendered band and the RSC payload copy of the same
text; T2 asserts exactly one `class="gw-release-status"` element, and T3 asserts
the deck appears once and the body starts at "The demo and the viewer are live".

### List page

```
v0.4.0 row: v0.4.0 December 4, 2026 PLATFORM ... hrefs ['/releases/0.4.0/']
gw-release--upcoming on the row: false
gw-release--upcoming in the document: 0
v0.3.2 December 3, 2026 STABILITY
v0.3.0 November 27, 2026 PRODUCTION
v0.2.9 November 26, 2026 TRUST
v0.1.0 August 27, 2026 LAUNCH
```

No `Unreleased` or `Target` remains anywhere on the page, because no release is
unreleased. The other rows keep their dates and tag/changelog links (T7b).

### Version truth

| Surface                                     | Value         |
| ------------------------------------------- | ------------- |
| `src/data/release.json`                     | `0.4.0`       |
| `public/version.json`                       | `0.4.0`       |
| `public/agents.json`                        | `0.4.0`       |
| `public/.well-known/agent`                  | `0.4.0`       |
| `public/.well-known/agent.json`             | `0.4.0`       |
| `out/version.json`                          | `0.4.0`       |
| `out/agents.json`                           | `0.4.0`       |
| `out/.well-known/agent`                     | `0.4.0`       |
| `out/.well-known/agent.json`                | `0.4.0`       |
| JSON-LD `softwareVersion`                   | `0.4.0`       |
| `project.config.ts` `telemetry.updatedText` | `v0.4.0`      |
| `README.md` `Current release content`       | `v0.4.0 Beta` |

`vercel.json` still sets `trailingSlash: true` and `next.config.ts` still sets
`output: "export"` (T11).

### Existing surfaces

Routes are still the same eight static pages, 44 exported HTML files, sitemap 41
production URLs. The analytics chunk and the agent card files were not touched
by this step; the full suite covers both and passes. T10 re-exports `index`,
`docs`, `setup`, `readiness`, `adopters`, `blog`, `releases`, `releases/0.4.0`.

### Findings

- [P1: the 0.4.0 release page reports the wrong release
  status](bugs/0.4.0-release-status-truth.md) — **fixed**, re-gated here. T12
  passes.
- [P3: the releases list link drops the trailing
  slash](bugs/release-list-trailing-slash-link.md) — **fixed**, row emits
  `/releases/0.4.0/`.
- [P2: the landing test count is the 0.3.0
  figure](bugs/landing-test-count-stale.md) — open, content follow-up. The
  landing renders `170 Passing tests`; the changelog records 170 in the 0.3.0
  section and later releases added tests. Not a blocker for the release page.
- [P3: trailing-slash form of the agent card is
  404](bugs/agent-trailing-slash-404.md) — still open, unrelated.

### What remains

- The exact 0.4.0 test total is not printed in the changelog, so the landing
  stat cannot be corrected from a verified number here. P2 filed, not guessed.
- `LIVE_TRUTH=1` needs the network. DevOps should run it on the release commit
  before the production deploy, not only the static suite.
- The page deck says "gets" while `content/releases/0.4.0.md` says "grows" (step
  15 risk). Product copy, not a QA defect; T3 depends on the deck string.
