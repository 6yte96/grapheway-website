import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { canonical, OG_IMAGE, pageMetadata } from "@/lib/seo";
import { releases } from "@/data/releases";
import { ArrowUpRight } from "@/components/sub/Arrow";

export const dynamicParams = false;

// Release facts come from the single source in `src/data/releases.ts`, so the
// header cannot drift from the list, the version data or the release note.
function releaseFacts(version: string) {
  const match = releases.find((entry) => entry.version === version);
  if (!match) throw new Error(`release data is missing for ${version}`);
  return {
    state: match.status === "unreleased" ? "Unreleased" : "Released",
    date: match.date,
    target: match.target,
    tag: match.tag,
  };
}

const release = releaseFacts("v0.4.0");

export async function generateMetadata() {
  return pageMetadata({
    title: `0.4.0: open the graph, budget the host | grapheway`,
    description:
      "The hosted demo gets a real graph viewer, the full graph data surface and a fail-closed Free-plan budget, and the demo core moves behind one host-neutral adapter with a documented kill switch.",
    path: "/releases/0.4.0/",
    imageAlt: "0.4.0: open the graph, budget the host",
  });
}

export default async function Release040Page() {
  const source = readFileSync(
    join(process.cwd(), "content/releases/0.4.0.md"),
    "utf-8",
  );
  // Strip the leading `# <title>` heading and the following `**Version...**` line
  const stripped = source
    .replace(/^# .+\r?\n/, "")
    .trimStart()
    .replace(/^\*\*Version[^\n]*\*\*\r?\n?/, "")
    .trim();
  // The header deck already renders the summary; drop the duplicate first paragraph.
  const body = stripped.replace(/^[\s\S]*?\n{2,}/, "").trim();
  const html = await marked.parse(body, { gfm: true });

  // Enhance <pre> and <table> for keyboard access (same pattern as the blog)
  const enhancedHtml =
    html
      .replace(/<pre>/g, '<pre tabindex="0">')
      .replace(
        /<table>/g,
        '<div class="gw-tablewrap" tabindex="0" role="region" aria-label="Data table"><table>',
      )
      .replace(/<\/table>/g, "</table></div>");

  const url = canonical("/releases/0.4.0/");

  return (
    <article className="gw-sub gw-article gw-release-note">
      <div className="gw-wrap gw-article__wrap">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
        />

        <Link href="/releases" className="gw-textlink gw-release-note__back">
          All releases
        </Link>

        <header className="gw-article__head gw-release-head">
          <span className="gw-kicker">Release notes</span>
          <h1 className="gw-article__title gw-release-head__title">
            0.4.0: open the graph, budget the host
          </h1>
          <p className="gw-article__deck gw-release-head__deck">
            The hosted demo gets a real graph viewer and the whole graph data surface,
            the demo core moves behind one host-neutral adapter, and a Free-plan budget
            keeps the public demo honest about what it costs.
          </p>
          <div
            className="gw-release-status"
            role="group"
            aria-label="Release status"
          >
            <span className="gw-release-status__state">{release.state}</span>
            <span className="gw-release-status__item">
              <span className="gw-release-status__label">
                {release.state === "Unreleased" ? "Target" : "Date"}
              </span>
              <span className="gw-release-status__value">
                {release.state === "Unreleased"
                  ? (release.target ?? "TBA")
                  : release.date}
              </span>
            </span>
            <span className="gw-release-status__tag">{release.tag}</span>
          </div>
        </header>

        <div
          className="gw-article__body"
          dangerouslySetInnerHTML={{ __html: enhancedHtml }}
        />

        <div className="gw-cta">
          <div>
            <h2>Get the latest release.</h2>
            <p>
              One command, no account, no API key. Works with Next.js, Express,
              Hono, Node, static hosts, Cloudflare Workers, Deno and Bun.
            </p>
          </div>
          <div className="gw-cta__side">
            <div className="gw-cta__commands">
              <code>npx -y grapheway@latest init</code>
              <code>npx -y grapheway@latest audit https://your.site</code>
            </div>
            <div className="gw-cta__links">
              <Link href="/releases" className="gw-textlink">
                All releases
                <ArrowUpRight />
              </Link>
              <Link href="/docs" className="gw-textlink">
                Docs
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>

        <p className="gw-sub__note">
          Written by 6yte96, the maintainer of grapheway.{" "}
          <Link href="/releases">More releases</Link> /{" "}
          <Link href="/docs">Docs</Link> /{" "}
          <Link href="/readiness">Agent Readiness Index</Link>
        </p>
      </div>
    </article>
  );
}

const articleLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: "0.4.0: open the graph, budget the host",
  description:
    "The hosted demo gets a real graph viewer, the full graph data surface and a fail-closed Free-plan budget, and the demo core moves behind one host-neutral adapter with a documented kill switch.",
  url: canonical("/releases/0.4.0/"),
  datePublished: "2026-12-04",
  dateModified: "2026-12-04",
  image: OG_IMAGE,
  publisher: {
    "@type": "Organization",
    name: "Grapheway",
    url: "https://grapheway.6yte96.me/",
  },
};