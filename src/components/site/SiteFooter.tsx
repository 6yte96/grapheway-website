import Link from "next/link";
import { ArrowUpRight, GraphMark } from "@/components/dev/icons";
import { FOOTER_COLUMNS, SITE } from "@/components/dev/data";

export function SiteFooter({ home = true }: { home?: boolean }) {
  const year = new Date().getFullYear();
  const resolve = (href: string) =>
    href.startsWith("#") ? (home ? href : `/${href}`) : href;

  return (
    <footer className="site-chrome border-t border-line bg-[#08080A] pb-6 pt-16 font-sans">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_2.1fr]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em] text-ink"
            >
              <span className="grid h-9 w-9 place-items-center rounded-[7px] border border-accent/30 bg-accent-soft text-accent">
                <GraphMark size={22} />
              </span>
              Grapheway
            </Link>
            <p className="mt-3.5 max-w-[36ch] text-[11.5px] leading-relaxed text-body">
              An open protocol and zero-dependency toolkit for agent-readable
              websites. Your content, your graph, your rules.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-accent">
                {SITE.status} {SITE.version}
              </span>
              <span className="rounded-full border border-line px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-body">
                GPL-3.0
              </span>
              <span className="rounded-full border border-line px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-body">
                0 runtime deps
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
            {FOOTER_COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className="mb-3 font-mono text-[8px] font-normal uppercase tracking-[0.1em] text-faint">
                  {column.title}
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {column.links.map((link) => {
                    const href = resolve(link.href);
                    const external = href.startsWith("http");
                    const asset = /\.(json|txt|xml)$/.test(href);
                    const content = (
                      <>
                        {link.label}
                        {external ? <ArrowUpRight size={11} /> : null}
                      </>
                    );
                    return (
                      <li key={link.label}>
                        {external ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10.5px] leading-snug text-body transition-colors hover:text-ink"
                          >
                            {content}
                          </a>
                        ) : href.startsWith("#") || asset ? (
                          <a
                            href={href}
                            className="inline-flex items-center gap-1 text-[10.5px] leading-snug text-body transition-colors hover:text-ink"
                          >
                            {content}
                          </a>
                        ) : (
                          <Link
                            href={href}
                            className="inline-flex items-center gap-1 text-[10.5px] leading-snug text-body transition-colors hover:text-ink"
                          >
                            {content}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-5 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[8px] leading-relaxed text-faint">
            © {year} Grapheway. Open source under GPL-3.0. No account, no API key,
            no fees.
          </p>
          <div className="flex flex-wrap items-center gap-3.5 font-mono text-[8px] text-faint">
            <a href="/version.json" className="hover:text-accent">
              version.json
            </a>
            <a href="/llms.txt" className="hover:text-accent">
              llms.txt
            </a>
            <a href="/robots.txt" className="hover:text-accent">
              robots.txt
            </a>
            <a href="/sitemap.xml" className="hover:text-accent">
              sitemap.xml
            </a>
            <a href={SITE.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              GitHub
            </a>
            <a href="#main" className="inline-flex items-center gap-1 hover:text-accent">
              Back to top
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
