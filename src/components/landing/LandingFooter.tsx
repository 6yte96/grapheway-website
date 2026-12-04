import Link from "next/link";
import { Mark } from "./Mark";
import { OfflineNotice } from "./OfflineNotice";
import { footer, site } from "./content";


export function LandingFooter({ home = true }: { home?: boolean }) {
  const year = new Date().getFullYear();

  return (
    <footer className="gw-footer">
      <div className="gw-wrap">
        <div className="gw-footer__top">
          <div className="gw-footer__brand">
            <Link href="/" className="gw-brand">
              <Mark size={24} />
              <span className="gw-brand__name">Grapheway</span>
              <span className="gw-sr-only"> home</span>
            </Link>
            <p>{footer.tagline}</p>
            <span className="gw-footer__version">
              {site.version} / {site.status.toLowerCase()}
            </span>
          </div>

          <div className="gw-footer__columns">
            {footer.columns.map((column) => (
              <div className="gw-footer__col" key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => {
                    const isExternal = "external" in link && link.external;
                    return isExternal ? (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </a>
                      </li>
                    ) : !home && link.href.startsWith("#") ? (
                      <li key={link.href}>
                        <a href={`/${link.href}`}>{link.label}</a>
                      </li>
                    ) : (
                      <li key={link.href}>
                        <Link href={link.href}>{link.label}</Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="gw-footer__bottom">
          <p>
            &copy; {year} Grapheway contributors. GPL-3.0 License.
          </p>
          <div className="gw-footer__meta">
            <a href={`/version.json`}>version.json</a>
            <a href={`/llms.txt`}>llms.txt</a>
            <a href={`/robots.txt`}>robots.txt</a>
            <a href={`/sitemap.xml`}>sitemap.xml</a>
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>

        <OfflineNotice />
      </div>
    </footer>
  );
}
