import Link from "next/link";
import { FOOTER_COLUMNS, SITE } from "./data";
import { ArrowUpRight, GraphMark } from "./icons";

export function DevFooter() {
  return (
    <footer className="dev-footer">
      <div className="dev-wrap">
        <div className="dev-footer__top">
          <div className="dev-footer__brand">
            <Link href="/" className="dev-brand dev-brand--footer">
              <span className="dev-brand__mark">
                <GraphMark size={22} />
              </span>
              <span className="dev-brand__name">Grapheway</span>
            </Link>
            <p>
              An open protocol and zero-dependency toolkit for agent-readable
              websites. Your content, your graph, your rules.
            </p>
            <div className="dev-footer__badges">
              <span className="dev-badge dev-badge--accent">{SITE.status} {SITE.version}</span>
              <span className="dev-badge">GPL-3.0</span>
              <span className="dev-badge">0 runtime deps</span>
            </div>
          </div>

          <div className="dev-footer__columns">
            {FOOTER_COLUMNS.map((column) => (
              <nav className="dev-footer__col" key={column.title} aria-label={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) =>
                    link.href.startsWith("/") ? (
                      <li key={link.label}>
                        <Link href={link.href}>{link.label}</Link>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <a href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                          <ArrowUpRight size={11} />
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="dev-footer__bottom">
          <p>
            © 2026 Grapheway. Open source under GPL-3.0. No account, no API key,
            no fees.
          </p>
          <div className="dev-footer__bottom-links">
            <a href="/version.json">version.json</a>
            <a href="/llms.txt">llms.txt</a>
            <a href="/robots.txt">robots.txt</a>
            <a href="/sitemap.xml">sitemap.xml</a>
            <a href="#main" className="dev-footer__top-link">
              Back to top
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
