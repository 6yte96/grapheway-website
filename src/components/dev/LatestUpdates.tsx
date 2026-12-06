import articles from "@/data/articles.json";
import { releases } from "@/data/releases";
import { ArrowRight } from "./icons";

const latestArticle = [...articles].sort((a, b) => b.date.localeCompare(a.date))[0];
const latestRelease = releases.find((release) => release.status !== "unreleased") ?? releases[0];

export function LatestUpdates() {
  return (
    <section
      className="dev-section dev-section--ruled"
      id="updates"
      aria-labelledby="updates-title"
    >
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <h2 className="dev-h2" id="updates-title">
            The web should
            <span className="juice-accent-line">describe itself.</span>
          </h2>
          <p className="dev-body dev-section__lede">
            Read practical notes from the project and follow what changes with
            each release.
          </p>
        </div>

        <div className="dev-updates">
          <article className="dev-update-card">
            <div className="dev-update-card__meta">
              <span>Blog</span>
              <span>{latestArticle.readingTime} read</span>
            </div>
            <h3>{latestArticle.title}</h3>
            <p>{latestArticle.description}</p>
            <a className="dev-textlink" href={`/blog/${latestArticle.slug}/`}>
              Read the article
              <ArrowRight size={13} />
            </a>
          </article>

          <article className="dev-update-card dev-update-card--release">
            <div className="dev-update-card__meta">
              <span>Release notes</span>
              <span>{latestRelease.version}</span>
            </div>
            <h3>{latestRelease.title}</h3>
            <p>{latestRelease.summary}</p>
            <p className="dev-update-card__note">
              Recent hardening: empty crawls fail clearly, NAT64 addresses are
              guarded, and <code>--port 0</code> reports the actual port.
            </p>
            <a className="dev-textlink" href="/releases/">
              Browse releases
              <ArrowRight size={13} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
