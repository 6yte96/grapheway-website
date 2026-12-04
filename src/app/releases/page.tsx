import Link from "next/link";
import { PROJECT_CONFIG } from "@/config";
import { releases } from "@/data/releases";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight } from "@/components/sub/Arrow";
import { InlineCode } from "@/components/sub/InlineCode";

export const metadata = pageMetadata({
  title: `Release notes | ${PROJECT_CONFIG.brand.name}`,
  description:
    "What changed in grapheway, newest first. Honest probe failures, the verified hosted demo, production controls and the full release history.",
  path: "/releases/",
  imageAlt: "Grapheway release notes",
});

export default function ReleasesPage() {
  return (
    <section className="gw-sub gw-releases-page">
      <div className="gw-wrap">
        <header className="gw-sub__hero gw-sub__hero--wide">
          <span className="gw-kicker">Release notes</span>
          <h1 className="gw-sub__title">
            What changed, <em>newest first</em>
          </h1>
          <p className="gw-sub__lede">
            Every release is small, documented and shipped from main. Follow the
            feed or read the full history on GitHub.
          </p>
          <div className="gw-sub__actions">
            <a
              href="https://github.com/6yte96/grapheway/releases.atom"
              target="_blank"
              rel="noopener noreferrer"
              className="gw-textlink"
            >
              RSS feed
              <ArrowUpRight />
            </a>
          </div>
        </header>

        <div>
          {releases.map((release, index) => (
            <article
              key={release.version}
              className={`gw-release${release.status === "unreleased" ? " gw-release--upcoming" : ""}`}
              aria-labelledby={`release-${index}`}
            >
              <div className="gw-release__meta">
                <span className="gw-release__version">{release.version}</span>
                {release.status === "unreleased" ? (
                  <>
                    <span className="gw-release__status">Unreleased</span>
                    {release.target && (
                      <span className="gw-release__target">
                        {`Target ${release.target}`}
                      </span>
                    )}
                  </>
                ) : (
                  <span>{release.date}</span>
                )}
                <span className="gw-release__tag">{release.tag}</span>
              </div>
              <div className="gw-release__body">
                <h2 id={`release-${index}`}>{release.title}</h2>
                <p className="gw-release__summary">{release.summary}</p>
                <ul className="gw-release__points">
                  {release.points.map((point) => (
                    <li key={point}>
                      <InlineCode text={point} />
                    </li>
                  ))}
                </ul>
                {release.href.startsWith("/") ? (
                  // Next `Link` strips the trailing slash from paths whose last
                  // segment looks like a file extension (`0.4.0`), which would
                  // make this link disagree with the canonical URL. A plain
                  // anchor keeps the canonical `/releases/0.4.0/` form.
                  <a href={release.href} className="gw-textlink">
                    Full release notes
                    <ArrowUpRight />
                  </a>
                ) : (
                  <a
                    href={release.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gw-textlink"
                  >
                    Full release notes
                    <ArrowUpRight />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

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
              <Link href="/docs" className="gw-textlink">
                Read the docs
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>

        <p className="gw-sub__note">
          Full history on{" "}
          <Link href={PROJECT_CONFIG.links.github + "/releases"}>
            GitHub releases
          </Link>{" "}
          / <Link href="/readiness">Agent Readiness Index</Link> /{" "}
          <Link href="/adopters">Adoption index</Link>
        </p>
        <p className="gw-sub__note">
          0.2.0 to 0.2.2 were early npm previews with no release notes.
        </p>
      </div>
    </section>
  );
}
