// QA harness for the 0.4.0 release page gate (steps 13 and 16). Owned by QA
// Engineer.
//
// Static checks run against the repo and the static export. They do not need
// the network. The release-truth check is opt-in because it reads public
// release surfaces (npm, GitHub, the demo):
//
//   bun run build && node --test tests/deploy/release-page.test.mjs
//   LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs   # + live truth
//
// The page is now correct as released (2026-12-04, Beta label). The checks
// assert the released state: the detail band says Released with the real date,
// the list row is a normal row, and the tag and version surfaces are live. The
// LIVE_TRUTH check stays the regression test for the step 13 P1: a page that
// says "Unreleased" while npm, GitHub and the demo already serve that version
// must fail.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const REPO = resolve(process.env.REPO_DIR ?? process.cwd());
const OUT = join(REPO, process.env.OUT_DIR ?? "out");
const ORIGIN = "https://grapheway.6yte96.me";
const LIVE_TRUTH = process.env.LIVE_TRUTH === "1";

const DETAIL = "releases/0.4.0/index.html";
const LIST = "releases/index.html";
const README = "https://github.com/6yte96/grapheway";
const CHANGELOG = `${README}/blob/main/CHANGELOG.md`;
const LIVE_TAG = `${README}/releases/tag/v0.4.0`;

const readOut = (p) => readFile(join(OUT, p), "utf8");

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

// Tag-stripped, whitespace-collapsed text. Inline tags become spaces so two
// adjacent spans never merge into one word.
function visibleText(html) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function headings(html) {
  const out = [];
  for (const m of html.matchAll(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi)) {
    out.push({ tag: m[1].toLowerCase(), text: visibleText(m[2]) });
  }
  return out;
}

function hrefs(html) {
  return [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
}

// ---------- page and header facts ----------

test("T1 the detail page is exported and is non-empty", async () => {
  const html = await readOut(DETAIL);
  assert.ok(html.length > 10_000, `detail page is only ${html.length} bytes`);
  assert.match(html, /<h1[^>]*>0\.4\.0: open the graph, budget the host<\/h1>/);
});

test("T2 the header carries the release facts exactly once", async () => {
  const html = await readOut(DETAIL);
  const status = html.match(/<div class="gw-release-status"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(status, "release status band is missing");
  const facts = visibleText(status[1]);
  const state = facts.match(/\b(Unreleased|Released)\b/);
  assert.ok(state, `status band has no state: ${facts}`);
  assert.match(facts, /PLATFORM/);
  if (state[1] === "Unreleased") {
    assert.match(facts, /Target 2026-12-05/);
  } else {
    assert.match(facts, /Date December 4, 2026/, `released band is missing the date: ${facts}`);
  }
  assert.equal((html.match(/class="gw-release-status"/g) ?? []).length, 1);
});

test("T3 the visible body starts at the released demo line and does not repeat the deck", async () => {
  const html = await readOut(DETAIL);
  const text = visibleText(html);
  const deck =
    "The hosted demo gets a real graph viewer and the whole graph data surface, the demo core moves behind one host-neutral adapter, and a Free-plan budget keeps the public demo honest about what it costs.";
  assert.equal(
    (text.match(/The hosted demo gets a real graph viewer and the whole graph data surface/g) ?? [])
      .length,
    1,
    "the header summary is repeated in the visible body",
  );
  assert.ok(text.includes(deck), "the header deck is missing");
  const bodyStart = text.indexOf("The demo and the viewer are live");
  assert.ok(bodyStart > text.indexOf(deck), "the body does not start after the header deck");
  assert.equal(
    (text.match(/The demo and the viewer are live/g) ?? []).length,
    1,
    "the released body start is missing or repeated",
  );
  assert.ok(!text.includes("Until the cut"), "the older 'Until the cut' copy is still visible");
});

test("T4 every public section is rendered as an h2", async () => {
  const html = await readOut(DETAIL);
  const h2 = headings(html)
    .filter((h) => h.tag === "h2")
    .map((h) => h.text);
  for (const s of ["Added", "Changed", "Fixed", "Security", "Known issues", "Upgrade", "Links"]) {
    assert.ok(h2.includes(s), `missing public section: ${s}`);
  }
});

test("T5 the private release-record content does not leak", async () => {
  const html = await readOut(DETAIL);
  const text = visibleText(html);
  for (const s of ["Release record", "QA verdict", "Website entry", "rollback"]) {
    assert.ok(!text.includes(s), `private string leaked: ${s}`);
    assert.ok(!html.includes(s), `private string leaked in markup: ${s}`);
  }
  assert.ok(!text.includes("Version 0.4.0."), "the duplicated version line is still visible");
});

// ---------- links ----------

test("T6 the public links are absolute and reach the live changelog and tag", async () => {
  const html = await readOut(DETAIL);
  const href = hrefs(html);
  assert.ok(href.includes(CHANGELOG), `missing ${CHANGELOG}`);
  assert.ok(href.includes(LIVE_TAG), `missing live release tag ${LIVE_TAG}`);
  assert.ok(!href.some((h) => h.includes("../../../CHANGELOG.md")), "relative CHANGELOG link");
  assert.ok(!href.some((h) => h.startsWith("../")), "relative link in the release note");
});

test("T6b internal release links resolve in the export", async () => {
  const detail = await readOut(DETAIL);
  const list = await readOut(LIST);
  for (const html of [detail, list]) {
    for (const h of hrefs(html)) {
      if (!h.startsWith("/releases")) continue;
      const rel = h.replace(/^\//, "").replace(/\/$/, "");
      const file = join(OUT, rel, "index.html");
      const body = await readFile(file, "utf8");
      assert.ok(body.length > 0, `broken internal link: ${h}`);
    }
  }
});

test("T7 the v0.4.0 list row is a released row with the date and canonical link", async () => {
  const html = await readOut(LIST);
  const start = html.indexOf(">v0.4.0<");
  assert.ok(start > 0, "v0.4.0 row is missing");
  const row = html.slice(start, html.indexOf("</article>", start));
  const text = visibleText(row);
  assert.match(text, /v0\.4\.0/);
  assert.match(text, /December 4, 2026/, `released row is missing the date: ${text}`);
  assert.match(text, /PLATFORM/, `released row is missing the tag: ${text}`);
  assert.ok(!text.includes("Unreleased"), `released row still says Unreleased: ${text}`);
  assert.ok(!/\bTarget\b/.test(text), `released row still shows a target: ${text}`);
  assert.ok(
    hrefs(row).includes("/releases/0.4.0/"),
    `row link is not the canonical slash form: ${JSON.stringify(hrefs(row))}`,
  );
  assert.ok(
    !row.includes("gw-release--upcoming"),
    "released row still carries the upcoming modifier",
  );
});

test("T7b the other release rows keep their dates and tag links", async () => {
  const html = await readOut(LIST);
  const checks = [
    ["v0.3.2", "December 3, 2026", `${README}/releases/tag/v0.3.2`],
    ["v0.3.0", "November 27, 2026", `${README}/releases/tag/v0.3.0`],
    ["v0.2.9", "November 26, 2026", `${README}/releases/tag/v0.2.9`],
    ["v0.1.0", "August 27, 2026", `${README}/blob/main/CHANGELOG.md`],
  ];
  for (const [version, date, link] of checks) {
    const start = html.indexOf(`>${version}<`);
    assert.ok(start > 0, `row ${version} is missing`);
    const row = html.slice(start, html.indexOf("</article>", start));
    assert.match(visibleText(row), new RegExp(date.replace(/ /g, "\\s+")), `${version} date`);
    assert.ok(hrefs(row).includes(link), `${version} link ${link}`);
  }
});

// ---------- SEO ----------

test("T8 the detail page has canonical, title, description, OG, Twitter and no noindex", async () => {
  const html = await readOut(DETAIL);
  const head = html.split("</head>")[0];
  assert.ok(
    head.includes(`<link rel="canonical" href="${ORIGIN}/releases/0.4.0/"/>`),
    "canonical is missing or wrong",
  );
  assert.match(head, /<title>0\.4\.0: open the graph, budget the host \| grapheway<\/title>/);
  assert.match(head, /<meta name="description" content="[^"]+"/);
  assert.match(head, /<meta property="og:title"/);
  assert.match(head, /<meta property="og:url" content="https:\/\/grapheway\.6yte96\.me\/releases\/0\.4\.0\/"/);
  assert.match(head, /<meta property="og:image"/);
  assert.match(head, /<meta name="twitter:card"/);
  assert.match(head, /<meta name="twitter:title"/);
  assert.match(head, /<meta name="twitter:image"/);
  assert.ok(!/noindex/i.test(head), "noindex leaked into the detail page");
});

test("T8b the sitemap has 41 production URLs including /releases/0.4.0/", async () => {
  const xml = await readOut("sitemap.xml");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 41);
  for (const l of locs) assert.ok(l.startsWith(`${ORIGIN}/`), `non-production loc: ${l}`);
  assert.ok(locs.includes(`${ORIGIN}/releases/0.4.0/`), "0.4.0 is missing from the sitemap");
});

test("T8c release.json is 0.4.0 and the page JSON-LD softwareVersion agrees", async () => {
  const rel = JSON.parse(await readFile(join(REPO, "src/data/release.json"), "utf8"));
  assert.equal(rel.version, "0.4.0", "release.json does not match the released page");
  const html = await readOut(DETAIL);
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, "JSON-LD is missing");
  const data = JSON.parse(decodableLd(ld[1]));
  const app = [].concat(data).find((d) => d["@type"] === "SoftwareApplication");
  assert.ok(app, "SoftwareApplication JSON-LD is missing");
  assert.equal(app.softwareVersion, "0.4.0");
});

function decodableLd(s) {
  return s.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
}

// ---------- typography and existing surface ----------

test("T9 no rendered heading starts with a hyphen, en dash or em dash", async () => {
  for (const p of [DETAIL, LIST]) {
    const html = await readOut(p);
    const bad = headings(html).filter((h) => /^[-\u2013\u2014]/.test(h.text));
    assert.deepEqual(bad, [], `${p} has dash-prefixed headings`);
  }
});

test("T10 the existing static routes are still exported", async () => {
  for (const p of [
    "index.html",
    "docs/index.html",
    "setup/index.html",
    "readiness/index.html",
    "adopters/index.html",
    "blog/index.html",
    "releases/index.html",
    "releases/0.4.0/index.html",
  ]) {
    const html = await readOut(p);
    assert.ok(html.length > 1000, `${p} is empty`);
  }
});

test("T11 the site version surfaces are 0.4.0 and the export config is unchanged", async () => {
  // `public/` is the source written by generate-version.mjs; `out/` is the
  // deployed bytes. Both must agree with release.json at 0.4.0.
  for (const p of ["version.json", "agents.json", ".well-known/agent", ".well-known/agent.json"]) {
    const body = await readFile(join(OUT, p), "utf8");
    assert.equal(JSON.parse(body).version, "0.4.0", `out/${p} version is stale`);
  }
  for (const p of ["version.json", "agents.json", ".well-known/agent", ".well-known/agent.json"]) {
    const body = await readFile(join(REPO, "public", p), "utf8");
    assert.equal(JSON.parse(body).version, "0.4.0", `public/${p} version is stale`);
  }
  const cfg = JSON.parse(await readFile(join(REPO, "vercel.json"), "utf8"));
  assert.equal(cfg.trailingSlash, true);
  const next = await readFile(join(REPO, "next.config.ts"), "utf8");
  assert.match(next, /output:\s*"export"/);
});

// ---------- live release truth (opt-in, the P1 regression test) ----------

test("T12 live truth: the page status matches npm, GitHub and the demo", { skip: !LIVE_TRUTH }, async () => {
  const html = await readOut(DETAIL);
  const text = visibleText(html);
  const version = (html.match(/<h1[^>]*>(\d+\.\d+\.\d+):/) ?? [])[1];
  assert.ok(version, "could not read the page version");

  const npm = await (await fetch("https://registry.npmjs.org/grapheway/latest", {
    signal: AbortSignal.timeout(10_000),
  })).json();
  const demo = await (await fetch("https://grapheway-mcp.usmani3923.workers.dev/.well-known/agent", {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  })).json();
  const gh = await fetch(`https://api.github.com/repos/6yte96/grapheway/releases/tags/v${version}`, {
    signal: AbortSignal.timeout(10_000),
  });

  const published = {
    npm: npm.version === version,
    demo: demo.version === version,
    github: gh.status === 200,
  };
  if (!published.npm && !published.demo && !published.github) return;

  assert.ok(
    !text.includes("Unreleased"),
    `page says Unreleased but ${version} is published: ${JSON.stringify(published)}`,
  );
  assert.ok(
    !text.includes("Until the cut, the demo URL serves 0.3.2"),
    `page says the demo serves 0.3.2 but the demo is ${demo.version}`,
  );
});
