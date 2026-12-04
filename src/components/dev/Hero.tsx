import Link from "next/link";
import { ConsolePreview } from "./ConsolePreview";
import { DevCopy } from "./DevCopy";
import { Quickstart } from "./Quickstart";
import { ECOSYSTEM, SITE } from "./data";
import {
  ArrowRight,
  ArrowUpRight,
  CheckIcon,
  ClockIcon,
  SparkIcon,
} from "./icons";

function HandshakeCard() {
  return (
    <aside className="dev-handshake" aria-label="Agent handshake example">
      <div className="dev-handshake__bar">
        <span className="dev-window__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="dev-handshake__title">agent handshake</span>
        <span className="dev-status dev-status--live">
          <i aria-hidden="true" />
          200 OK
        </span>
      </div>

      <div className="dev-handshake__body">
        <p className="dev-handshake__request">
          <span className="dev-mono-muted">GET</span>{" "}
          <span>/.well-known/agent</span>
        </p>
        <pre tabIndex={0} className="dev-handshake__code">
          <code>{`{
  "protocol": "grapheway",
  "version": "${SITE.version.replace(/^v/, "")}",
  "capabilities": [
    "graph", "mcp", "actions"
  ],
  "endpoints": {
    "graph": "/graph/v1",
    "mcp": "/mcp"
  }
}`}</code>
        </pre>

        <div className="dev-handshake__flow" aria-label="What happens next">
          <div className="dev-handshake__flow-row">
            <span className="dev-flow-icon">
              <SparkIcon size={13} />
            </span>
            <span>Claude calls tools/list</span>
            <span className="dev-flow-ok">
              <CheckIcon size={12} />
              4 graph tools
            </span>
          </div>
          <div className="dev-handshake__flow-row">
            <span className="dev-flow-icon">
              <ClockIcon size={13} />
            </span>
            <span>Cursor walks a path</span>
            <span className="dev-flow-ok">
              <CheckIcon size={12} />
              2 hops
            </span>
          </div>
          <div className="dev-handshake__flow-row">
            <span className="dev-flow-icon">
              <ArrowRight size={13} />
            </span>
            <span>Your action runs</span>
            <span className="dev-flow-ok">
              <CheckIcon size={12} />
              audited
            </span>
          </div>
        </div>
      </div>

      <div className="dev-handshake__foot">
        <span>No account</span>
        <span>No API key</span>
        <span>No fee</span>
      </div>
    </aside>
  );
}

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

        <div className="dev-hero__top">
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

          <HandshakeCard />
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

      <div className="dev-wrap dev-console-wrap">
        <ConsolePreview />
      </div>
    </section>
  );
}
