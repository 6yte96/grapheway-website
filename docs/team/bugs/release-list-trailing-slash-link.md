---
type: bug
severity: P3
status: fixed
created: 2026-12-04
completed: 2026-12-04
description: The releases list links to /releases/0.4.0 without the trailing slash while the canonical, sitemap and export use /releases/0.4.0/.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-04T01:10:00Z
---

# P3: the list row link drops the trailing slash

## Impact

On `/releases/`, the "Full release notes" link renders as
`href="/releases/0.4.0"`. The canonical URL, the sitemap and the exported file
all use `/releases/0.4.0/`, and the site sets `trailingSlash: true`. A click
therefore takes one extra `308` hop to the slash form. No 404, no loop, no wrong
content. Small crawl and latency cost, and a small inconsistency with every
other internal link on the page.

## Reproduction

```
$ grep -o 'href="/releases[^"]*"' out/releases/index.html | sort | uniq -c
      1 href="/releases/"
      1 href="/releases/0.4.0"
$ grep -o '<link rel="canonical"[^>]*>' out/releases/0.4.0/index.html
<link rel="canonical" href="https://grapheway.6yte96.me/releases/0.4.0/"/>
$ grep -o '<loc>[^<]*0.4.0[^<]*</loc>' out/sitemap.xml
<loc>https://grapheway.6yte96.me/releases/0.4.0/</loc>
```

## Expected vs actual

- **Expected:** the internal link matches the canonical form,
  `/releases/0.4.0/`.
- **Actual:** Next `Link` renders the slashless form, so the click relies on the
  host redirect.

## Fix direction

Make the list link emit the trailing slash, or normalize internal release hrefs
in one place. Verify with the static export that the href ends in `/` and that
`out/releases/0.4.0/index.html` still resolves. Not a release blocker.

## Resolution (step 16, QA)

Step 15 replaced Next `Link` with a plain `<a>` for internal release hrefs, so
the row now emits the canonical form.

```
$ python3 - <<'PY'
html = open('out/releases/index.html').read()
start = html.index('>v0.4.0<')
row = html[start:html.index('</article>', start)]
import re; print(re.findall(r'href="([^"]*)"', row))
PY
['/releases/0.4.0/']
```

T6b walks every internal `/releases…` href in the detail and list pages and
opens the matching exported `index.html`; it passes. The row link no longer
costs a `308`. The separate P3 `agent-trailing-slash-404.md` remains open.

## Correction (step 17, DevOps)

The 308 direction assumed here is the opposite of the live host. On Vercel,
`/releases/0.4.0/` is the side that returns `308`, and `/releases/0.4.0` is the
`200` that serves the page, because the dotted final segment is read as a file
name. The row link now points at a URL that redirects, which is correct only
until the URL form is fixed. Superseded by the P1
`release-url-trailing-slash-308.md`; no code change reverted.
