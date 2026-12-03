---
type: bug
severity: P3
status: open
created: 2026-12-03
description: /.well-known/agent/ returns 404 while /.well-known/agent.json/ returns 200, because the rewrite source is exact and trailingSlash is true.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-03T17:05:00Z
---

# P3: trailing-slash form of the agent card is 404

## Impact

An agent or crawler that normalizes a URL to a trailing slash gets `404` on the
primary agent surface. The canonical form (`/.well-known/agent`, no slash)
works, and the `.json` form works with or without a slash, so the blast radius
is small. Low severity.

## Reproduction

```
$ curl -sS -o /dev/null -w '%{http_code}\n' https://grapheway.6yte96.me/.well-known/agent/
404

$ curl -sS -o /dev/null -w '%{http_code}\n' https://grapheway.6yte96.me/.well-known/agent.json/
200

$ curl -sSI https://grapheway.6yte96.me/.well-known/agent.json/
HTTP/2 200
content-type: application/json; charset=utf-8
content-length: 1220
```

`vercel.json` sets `"trailingSlash": true` and rewrites the exact source
`/.well-known/agent` to `/.well-known/agent.json`. The exact source does not
match `/.well-known/agent/`, so the slash form falls through to the static
handler and 404s. The `.json` file is a real file, so Vercel serves it with or
without the slash.

## Expected vs actual

- Expected: a trailing-slash variant of a documented agent URL should resolve
  (redirect to the canonical form or serve the same body).
- Actual: `404` for `/.well-known/agent/`, `200` for `/.well-known/agent.json/`.

## Fix direction

Add a redirect or rewrite for `/.well-known/agent/` to the canonical
`/.well-known/agent.json` (or to `/.well-known/agent`), and re-run P4 to P6. Not
in the recovery slice; the canonical URLs are correct today.
