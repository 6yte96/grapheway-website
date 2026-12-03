---
type: handoff
step: 1
agent: Product Designer
status: done
next: DevOps Engineer
created: 2026-12-03
description: Production recovery is specified and evidenced; DevOps must land a green 4fa8940 deploy and prove the agent MIME.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T12:40:00Z
---

# Step 1: Recover production

## Goal

Get `https://grapheway.6yte96.me/` serving the intended `main` build and prove
it. Slice 1, approved by the founder. Two defects and one hygiene issue:

1. Production is one commit behind `main` (live `grapheway-gm5mzt1d9`, target
   `4fa8940`), because `grapheway-qr5it6xoa` failed at 06:53 UTC in
   `next/font/google`.
2. `/.well-known/agent` is served as `application/octet-stream` and
   `/.well-known/agent.json` is `404`.
3. Two Vercel projects exist for one repo and the README still says the live
   site stays on the old monorepo, so the next deploy is ambiguous.

No new features, no copy, no design, no domain change.

## Inputs

- `AGENTS.md`, `docs/team/AGENTS.md`, `docs/team/index.md`,
  `docs/team/product.md`
- `README.md`, `vercel.json`, `scripts/finalize-export.mjs`,
  `src/lib/landing-fonts.ts`, `package.json`, `.vercel/project.json`
- Live checks on `https://grapheway.6yte96.me/` (see Evidence)
- `vercel project ls` and `vercel ls grapheway`
- Git history for the files that define the fix

## What I did

- Read the named files and the team graph, then re-verified the P1 state live
  rather than trusting the boot check. Every claim below is reproduced output.
- Traced the defect to a commit rather than to a code bug: `git log` shows
  `scripts/finalize-export.mjs`, `public/.well-known/agent.json` and the current
  `vercel.json` headers/rewrite **all landed in `4fa8940`**, the commit
  production is not running. That is why the preview is right, the domain is
  wrong, and `bun run build` passes locally.
- Confirmed the served `/.well-known/agent` body already equals the repo's file
  byte for byte, so the content is not stale. Only the content type and the
  `.json` route are wrong. This shrinks the fix to "deploy", not "patch".
- Confirmed the failure mode is safe: the 06:53 build failed and the domain kept
  serving the previous `Ready` build. A bad build cannot take the site down.
- Wrote `brief.md` and `spec.md` with twelve production checks (P1 to P12) and
  the six states mapped honestly, including the three that do not apply to a
  static site.
- Did not touch product code, `README.md`, `vercel.json`, or any deployment.

## Decisions

1. **Fix by deploying, not by patching.** No product code change is justified
   until a deploy of `4fa8940` is observed failing. Product code stays untouched
   in this slice. `vercel.json` is believed correct and must not be edited
   without proving it wrong.
2. **Build determinism is part of the slice.** One retry is allowed. If the font
   build fails a second time, remove the build-time network fetch (self-host or
   `next/font/local`). A retry that happens to pass leaves the same failure
   scheduled for next week, which does not satisfy "recover production".
3. **`grapheway` is the canonical project.** It owns the domain and is
   Git-connected. `grapheway-website` (the local `.vercel` link) should stop
   being a deploy target, or be renamed so the name cannot be mistaken for the
   live site.
4. **Deploy from a Git build, not a local CLI upload, when possible.** The
   acceptance check requires the deployment to be attributed to `4fa8940`. The
   working tree has untracked team docs, so a local `vercel deploy --prod` would
   not correspond to that commit. If CLI is the only path, deploy from a clean
   worktree at `4fa8940` and record the SHA in the handoff.
5. **Rollback is promote, not rebuild.** `vercel promote grapheway-gm5mzt1d9`
   restores the last known-good build in seconds.
6. **The MIME checks are non-waivable.** P4 and P5 are the reason the slice
   exists. Everything else can be explained; those two cannot.

## Evidence

Reproduced 2026-12-03, ~12:15 PKT, against the live domain.

```
$ curl -sI https://grapheway.6yte96.me/.well-known/agent
HTTP/2 200
content-type: application/octet-stream        <-- defect 1

$ curl -sI https://grapheway.6yte96.me/.well-known/agent.json
HTTP/2 404                                    <-- defect 2
content-type: text/html; charset=utf-8

$ curl -sI https://grapheway.6yte96.me/agents.json
HTTP/2 200
content-type: application/json; charset=utf-8

$ curl -sI https://grapheway.6yte96.me/sitemap.xml
HTTP/2 200
content-type: application/xml                 (declared as application/xml; charset=utf-8)

$ curl -sI https://grapheway.6yte96.me/robots.txt
HTTP/2 200
content-type: text/plain; charset=utf-8
```

Body is already correct, so the content is not the problem:

```
$ curl -s .../.well-known/agent | sha256sum
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045
$ sha256sum public/.well-known/agent public/.well-known/agent.json
452ff0d2...  public/.well-known/agent
452ff0d2...  public/.well-known/agent.json
```

Root cause is a commit boundary, not a code defect:

```
$ git log --oneline -- scripts/finalize-export.mjs public/.well-known/agent.json vercel.json
4fa8940 chore: move the website deploy to Vercel previews
$ git log --oneline -1
4fa8940
```

Deployment state:

```
$ vercel ls grapheway
23m  grapheway-qr5it6xoa  Error   Production  15s
34m  grapheway-gm5mzt1d9  Ready   Production  39s

$ vercel project ls
grapheway           https://grapheway-usmani391s-projects.vercel.app   2026-12-03T06:53
grapheway-website   -                                                  2026-12-03T06:57
```

Route and canonical baseline (P8 to P12 pass today except where noted):

```
200 /            200 /docs/      200 /setup/      200 /readiness/
200 /adopters/   200 /releases/  200 /blog/       404 /nope-404-check/

$ curl -s https://grapheway.6yte96.me/ | grep canonical
<link rel="canonical" href="https://grapheway.6yte96.me/"/>
<meta property="og:url" content="https://grapheway.6yte96.me/"/>
no noindex present

$ curl -s .../sitemap.xml | grep -c "<loc>"
40        (all 40 on the production origin; zero foreign hosts)
```

`/.well-known/agent` returns `200` rather than `401`, so the production domain
is not behind Deployment Protection. The preview is, which is why `vercel curl`
is needed there.

## Files changed

- `docs/team/brief.md` (filled: job, user, pain, outcome, constraint, non-goals,
  deadline)
- `docs/team/spec.md` (filled: 6 user stories, core flow, P1 to P12 acceptance
  checks, six states, non-goals, success metric, rollback)
- `docs/team/handoffs/step1.md` (this file)
- `docs/team/handoffs.md` (linked under `## Chain`)
- `docs/team/log.md` (one line)

No product code, no `README.md`, no `vercel.json`, no deployment. Those belong
to DevOps in step 2.

## Open questions

1. **Is the font failure deterministic?** The reported
   `TypeError: Cannot read properties of null (reading '1')` in
   `next/font/google` smells like a failed metadata fetch, but that is a guess
   and I did not read the build log. Both projects report Node `26.x`, while the
   README promises Node 20+. Pinning the Node version may be the actual fix, not
   the font loader.
2. **Who owns the font-loading change if a retry fails twice?** Proposed: DevOps
   applies it, Frontend Designer reviews that no face, weight or size changed.
   Needs founder sign-off only if the visual output changes, which it should
   not.
3. **Rename or delete `grapheway-website` on Vercel?** It has no production
   alias and only exists because of a stale local `.vercel` link. Deleting it is
   reversible; renaming it to `grapheway-preview` is clearer. Founder's call.
4. **`/sitemap.xml` returns `application/xml` without `charset=utf-8`**, while
   `vercel.json` declares the charset. Harmless for crawlers, but it means one
   declared header is not taking effect. Not in scope; noted so nobody claims
   the header block is fully proven.

## Risks

- **A retry that passes for the wrong reason** leaves production one network
  blip away from the same failure. Mitigated by decision 2.
- **Alias moves to a build with preview-shaped SEO output.**
  `generate-sitemap.mjs` keys on `VERCEL_ENV === "preview"`, which Vercel sets
  for a `--prod` build, so this should not happen. P9 and P11 verify it anyway.
  Do not deploy with `NEXT_PUBLIC_PREVIEW=1` in the environment.
- **Local CLI deploy from a dirty tree** would produce a deployment that is not
  `4fa8940`, failing P1 while looking successful. Mitigated by decision 4.
- **Two Git-connected projects** could race on the same push and double-deploy,
  with the loser owning the alias. Resolve the link before pushing, not after.
- **Deployment Protection leaking into production** would turn every agent fetch
  into `401` and would look like a total outage. P12 and the state table catch
  it.
- **Registry check noise.** `scripts/check-release.mjs` warns on an npm mismatch
  and only fails under `STRICT_RELEASE=1`. A warning is not a build failure; do
  not treat it as one.

## Next agent

**DevOps Engineer.** Read `docs/team/spec.md` and run it as a checklist.

Suggested order:

1. Read the failed build log for `grapheway-qr5it6xoa` and check the Node
   runtime on both projects. Answer open question 1 before changing anything.
2. Get a green preview build that emits `out/.well-known/agent.json` and no
   `out/.well-known/agent` under `VERCEL=1`.
3. Confirm the canonical project and the `.vercel` link; fix `README.md`
   "Deploy" so it names `grapheway` and drops the old-monorepo sentence.
4. Ask the founder, then deploy production from `4fa8940` and confirm the alias.
5. Run P1 to P12 and paste raw output into step 2. Record the rollback command.
6. If any of P4, P5, P9 or P11 fails, promote `grapheway-gm5mzt1d9` first.

Do not edit `vercel.json` unless a check proves the repo is wrong. Do not change
fonts, copy, or layout.
