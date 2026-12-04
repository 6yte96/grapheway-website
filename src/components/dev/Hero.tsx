import Link from "next/link";
import { ConsolePreview } from "./ConsolePreview";
import { DevCopy } from "./DevCopy";
import { Quickstart } from "./Quickstart";
import { ECOSYSTEM } from "./data";
import { ArrowRight, ArrowUpRight } from "./icons";

export function Hero() {
  return (
    <section className="dev-hero" aria-labelledby="hero-title">
      <div className="dev-hero__grid-bg" aria-hidden="true" />
      <div className="dev-wrap">
        <div className="dev-hero__head">
          <p className="dev-eyebrow dev-eyebrow--hero">
            <span className="dev-eyebrow__slash">/</span>
            open protocol for agent-ready websites
          </p>

          <h1 className="dev-h1" id="hero-title">
            <span>Your site</span>{" "}
            <span>
              opens its own <em>door</em>.
            </span>
          </h1>
        </div>

        <div className="dev-hero__copy">
          <p className="dev-lede">
            An open protocol for AI agents to discover, traverse, and act on
            website content as a live knowledge graph, with no scraping and no
            fees. Expose typed nodes, edges, actions, and a native MCP endpoint
            from one config file.
          </p>

          <div className="dev-hero__actions">
            <DevCopy
              value="npm i grapheway"
              label="npm i grapheway"
              copiedLabel="Command copied"
              ariaLabel="Copy the install command: npm i grapheway"
              className="dev-btn dev-btn--accent dev-btn--lg dev-copy--command"
            />
            <a className="dev-btn dev-btn--ghost dev-btn--lg" href="#get-started">
              Get started
              <ArrowRight size={15} />
            </a>
            <Link className="dev-textlink dev-hero__docs" href="/docs/">
              Explore docs
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <p className="dev-hero__fineprint">
            Zero dependencies. GPL-3.0. Your runtime, your rules.
          </p>
        </div>

        <div className="dev-hero__console">
          <div className="dev-hero__console-caption">
            <span className="dev-label">
              <span className="dev-dot dev-dot--accent" aria-hidden="true" />
              live agent surface
            </span>
            <span className="dev-hero__console-note">
              A working preview. Click through the inspector.
            </span>
          </div>
          <ConsolePreview />
        </div>

        <div className="dev-ecosystem" aria-label="Works with">
          <span className="dev-ecosystem__label">Works with</span>
          <ul className="dev-ecosystem__list">
            {ECOSYSTEM.map((item) => (
              <li key={item.label}>
                <span>{item.label}</span>
                <span className="dev-ecosystem__note">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>

        <Quickstart />
      </div>
    </section>
  );
}
