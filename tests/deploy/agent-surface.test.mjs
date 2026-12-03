// QA harness for the production recovery (step 3). Owned by QA Engineer.
//
// Static checks always run against the repo (vercel.json, public/, and an
// optional build output). Live checks run only when BASE_URL is set, and every
// live request is cache-busted so a CDN copy cannot mask the alias.
//
//   node --test tests/deploy/                       # static contract only
//   BASE_URL=https://grapheway.6yte96.me node --test tests/deploy/
//   REPO_DIR=/path/at/0e3a2a6 OUT_DIR=out node --test tests/deploy/   # before-state proof
//   VERCEL_EXPORT=1 node --test tests/deploy/       # assert the VERCEL=1 export contract
//
// Protected (preview) deployments are NOT tested here: they return 302 to SSO
// without a bypass. Those checks use `vercel curl` and are recorded by hand in
// docs/team/test-report.md.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createHash, randomBytes } from "node:crypto";
import { join, resolve } from "node:path";

const REPO = resolve(process.env.REPO_DIR ?? process.cwd());
const OUT = join(REPO, process.env.OUT_DIR ?? "out");
const BASE = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const ORIGIN = "https://grapheway.6yte96.me";
const VERCEL_EXPORT = process.env.VERCEL_EXPORT === "1";
const JSON_CT = "application/json; charset=utf-8";

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const exists = (p) => access(p).then(() => true, () => false);
const read = (p) => readFile(join(REPO, p));

async function live(path, init = {}) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${BASE}${path}${sep}qa=${Date.now()}-${randomBytes(3).toString("hex")}`;
  const res = await fetch(url, {
    redirect: "manual",
    cache: "no-store",
    headers: { "cache-control": "no-cache", pragma: "no-cache" },
    ...init,
  });
  const body = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, body, url };
}

// ---------- static contract ----------

test("S1 vercel.json rewrites /.well-known/agent to /.well-known/agent.json", async () => {
  const cfg = JSON.parse(await read("vercel.json"));
  const rw = (cfg.rewrites ?? []).find((r) => r.source === "/.well-known/agent");
  assert.ok(rw, "rewrite for /.well-known/agent is missing");
  assert.equal(rw.destination, "/.well-known/agent.json");
});

test("S2 vercel.json declares JSON Content-Type for /.well-known/agent", async () => {
  const cfg = JSON.parse(await read("vercel.json"));
  const h = (cfg.headers ?? []).find((x) => x.source === "/.well-known/agent");
  assert.ok(h, "header block for /.well-known/agent is missing");
  const ct = h.headers.find((x) => x.key.toLowerCase() === "content-type");
  assert.equal(ct?.value, JSON_CT);
});

test("S3 public/.well-known/agent and agent.json are byte-identical", async () => {
  const a = await read("public/.well-known/agent");
  const b = await read("public/.well-known/agent.json");
  assert.equal(sha256(a), sha256(b));
  JSON.parse(a); // must parse
});

test("S4 export contract: agent.json always; extensionless agent only off-Vercel", async (t) => {
  if (!(await exists(join(OUT, ".well-known")))) {
    t.skip(`no build output at ${OUT}`);
    return;
  }
  const hasAgent = await exists(join(OUT, ".well-known", "agent"));
  assert.ok(await exists(join(OUT, ".well-known", "agent.json")), "out/.well-known/agent.json missing");
  // Set VERCEL_EXPORT=1 for a VERCEL=1 build, LOCAL_EXPORT=1 for a plain build.
  if (VERCEL_EXPORT) {
    assert.equal(hasAgent, false, "VERCEL=1 export must NOT contain out/.well-known/agent");
  } else if (process.env.LOCAL_EXPORT === "1") {
    assert.equal(hasAgent, true, "local export must contain out/.well-known/agent");
  }
});

test("S5 release.json, version.json, agents.json and the agent card agree on the version", async () => {
  const rel = JSON.parse(await read("src/data/release.json"));
  const ver = JSON.parse(await read("public/version.json"));
  const agents = JSON.parse(await read("public/agents.json"));
  const card = JSON.parse(await read("public/.well-known/agent"));
  assert.equal(ver.version, rel.version);
  assert.equal(agents.version, rel.version);
  assert.equal(card.version, rel.version);
});

test("S6 public/robots.txt allows crawlers and names the production sitemap", async () => {
  const txt = (await read("public/robots.txt")).toString();
  assert.ok(!/^Disallow: \/$/m.test(txt), "production robots.txt must not Disallow /");
  assert.ok(txt.trimEnd().endsWith(`Sitemap: ${ORIGIN}/sitemap.xml`));
});

test("S7 public/sitemap.xml has 40 locs, all on the production origin", async () => {
  const xml = (await read("public/sitemap.xml")).toString();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 40);
  for (const l of locs) assert.ok(l.startsWith(`${ORIGIN}/`), `non-production loc: ${l}`);
});

// ---------- live contract (P1 to P12 and the permission state) ----------

const live_ = BASE ? test : test.skip;

live_("P4 /.well-known/agent is 200 application/json with no attachment", async () => {
  const r = await live("/.well-known/agent");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), JSON_CT);
  assert.ok(!/attachment/i.test(r.headers.get("content-disposition") ?? ""));
});

live_("P5 /.well-known/agent.json is 200 application/json", async () => {
  const r = await live("/.well-known/agent.json");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), JSON_CT);
});

live_("P6 both agent URLs are byte-identical to public/.well-known/agent", async () => {
  const a = await live("/.well-known/agent");
  const b = await live("/.well-known/agent.json");
  const repo = await read("public/.well-known/agent");
  assert.equal(sha256(a.body), sha256(repo));
  assert.equal(sha256(b.body), sha256(repo));
});

live_("P7 served card is self-consistent with release.json on the production origin", async () => {
  const rel = JSON.parse(await read("src/data/release.json"));
  const card = JSON.parse((await live("/.well-known/agent")).body);
  assert.equal(card.version, rel.version);
  assert.equal(card.url, `${ORIGIN}/`);
  assert.equal(card.endpoints.manifest, `${ORIGIN}/agents.json`);
});

live_("P8 seven routes return 200 and an unknown path is a real 404", async () => {
  for (const p of ["/", "/docs/", "/setup/", "/readiness/", "/adopters/", "/releases/", "/blog/"]) {
    const r = await live(p);
    assert.equal(r.status, 200, p);
  }
  const miss = await live("/nope-404-check/");
  assert.equal(miss.status, 404);
  assert.match(miss.body.toString(), /not on the graph/);
});

live_("P9 robots.txt is 200 text/plain, allows, names the sitemap", async () => {
  const r = await live("/robots.txt");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "text/plain; charset=utf-8");
  const txt = r.body.toString();
  assert.ok(!/^Disallow: \/$/m.test(txt));
  assert.ok(txt.trimEnd().endsWith(`Sitemap: ${ORIGIN}/sitemap.xml`));
});

live_("P10 sitemap.xml is 200 and every loc is on the production origin (40)", async () => {
  const r = await live("/sitemap.xml");
  assert.equal(r.status, 200);
  const locs = [...r.body.toString().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 40);
  for (const l of locs) assert.ok(l.startsWith(`${ORIGIN}/`), l);
});

live_("P11 home has canonical and og:url on the production origin and no noindex", async () => {
  const html = (await live("/")).body.toString();
  assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}/"/>`));
  assert.ok(html.includes(`<meta property="og:url" content="${ORIGIN}/"/>`));
  assert.ok(!/noindex/i.test(html.match(/<meta name="robots"[^>]*>/g)?.join("") ?? ""));
});

live_("P12 agents.json, llms.txt, version.json return 200 with the right types; version is 0.3.2", async () => {
  const rel = JSON.parse(await read("src/data/release.json"));
  const a = await live("/agents.json");
  const l = await live("/llms.txt");
  const v = await live("/version.json");
  assert.equal(a.headers.get("content-type"), JSON_CT);
  assert.equal(l.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(v.headers.get("content-type"), JSON_CT);
  assert.equal(JSON.parse(v.body).version, rel.version);
});

live_("Permission state: no public route is gated (no 401, 403 or www-authenticate)", async () => {
  for (const p of ["/", "/docs/", "/.well-known/agent", "/.well-known/agent.json", "/robots.txt", "/sitemap.xml"]) {
    const r = await live(p);
    assert.ok(![401, 403].includes(r.status), `${p} -> ${r.status}`);
    assert.equal(r.headers.get("www-authenticate"), null, p);
  }
});

live_("Redirects: /docs redirects once to /docs/ on the same host, no loop", async () => {
  const r = await live("/docs");
  assert.equal(r.status, 308);
  assert.equal(new URL(r.headers.get("location"), BASE).origin, new URL(BASE).origin);
  const follow = await live(new URL(r.headers.get("location"), BASE).pathname);
  assert.equal(follow.status, 200);
});
