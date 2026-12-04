#!/usr/bin/env node
/**
 * Generate the crawl surface from the real route list.
 *
 * Production: public/sitemap.xml with production URLs plus the full robots.txt.
 * Vercel preview (VERCEL_ENV=preview): no sitemap and robots.txt `Disallow: /`,
 * so a preview URL never competes with the custom domain. The preview origin is
 * never written into the sitemap or canonicals.
 *
 * SITE_URL is fixed to the production custom domain for every build. Canonicals
 * and JSON-LD come from PROJECT_CONFIG.meta.url, also the production domain.
 */

import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const SITE_URL = "https://grapheway.6yte96.me";
const today = new Date().toISOString().slice(0, 10);
const preview =
  process.env.VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_PREVIEW === "1";

if (SITE_URL !== "https://grapheway.6yte96.me") {
  throw new Error(`sitemap: expected SITE_URL, got ${SITE_URL}`);
}

const sitemapPath = join(root, "public", "sitemap.xml");
const robotsPath = join(root, "public", "robots.txt");

const robots = `# Grapheway, agent-readable by design.
# The landing page is a static agent surface: llms.txt, agents.json and JSON-LD.

User-agent: *
Allow: /

# Search + retrieval agents: read and cite this site.
User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# User-triggered agents: fetch on behalf of a human.
User-agent: ChatGPT-User
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Google-Agent
Allow: /

# Training crawlers: allowed here because this is an open-source project page.
User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: CCBot
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

if (preview) {
  await rm(sitemapPath, { force: true });
  await writeFile(
    robotsPath,
    "# Preview build. The production site is https://grapheway.6yte96.me/.\nUser-agent: *\nDisallow: /\n",
  );
  console.log("sitemap: skipped (preview, noindex)");
  process.exit(0);
}

const data = JSON.parse(
  await readFile(join(root, "src", "data", "agent-readiness.json"), "utf-8"),
);
const articles = JSON.parse(
  await readFile(join(root, "src", "data", "articles.json"), "utf-8"),
);

const pages = [
  { path: "", changefreq: "weekly", priority: "1.0" },
  { path: "docs", changefreq: "weekly", priority: "0.9" },
  { path: "setup", changefreq: "weekly", priority: "0.9" },
  { path: "readiness", changefreq: "weekly", priority: "0.9" },
  { path: "adopters", changefreq: "daily", priority: "0.8" },
  { path: "releases", changefreq: "weekly", priority: "0.8" },
  { path: "releases/0.4.0", changefreq: "monthly", priority: "0.6" },
  { path: "blog", changefreq: "weekly", priority: "0.9" },
  ...articles.map((article) => ({
    path: `blog/${article.slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
  ...data.results.map((site) => ({
    path: `readiness/${site.slug}`,
    changefreq: "monthly",
    priority: "0.6",
  })),
];

const entries = pages
  .map((page) => {
    const lastSegment = page.path.split("/").pop() ?? "";
    const trailing = page.path && !lastSegment.includes(".") ? "/" : "";
    const loc = page.path ? `${SITE_URL}/${page.path}${trailing}` : `${SITE_URL}/`;
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

await writeFile(sitemapPath, xml, "utf-8");
await writeFile(robotsPath, robots);
console.log(`sitemap: ${pages.length} URLs`);
