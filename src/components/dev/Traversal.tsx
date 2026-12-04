import { ArrowRight, CheckIcon, CloseIcon, ExternalIcon, SearchIcon } from "./icons";

function CrossList() {
  return (
    <ul className="dev-compare-list dev-compare-list--bad">
      <li>
        <CloseIcon size={13} /> Download the full HTML for every page
      </li>
      <li>
        <CloseIcon size={13} /> Strip nav, ads and scripts, then guess what matters
      </li>
      <li>
        <CloseIcon size={13} /> Repeat the whole crawl when the layout changes
      </li>
      <li>
        <CloseIcon size={13} /> No typed actions, no stable ids, no provenance
      </li>
    </ul>
  );
}

function CheckList() {
  return (
    <ul className="dev-compare-list dev-compare-list--good">
      <li>
        <CheckIcon size={13} /> Search a typed graph instead of parsing a document
      </li>
      <li>
        <CheckIcon size={13} /> Follow a path with every edge cited
      </li>
      <li>
        <CheckIcon size={13} /> Read clean markdown only when a node is relevant
      </li>
      <li>
        <CheckIcon size={13} /> Call the same action over HTTP or MCP
      </li>
    </ul>
  );
}

export function Traversal() {
  return (
    <section className="dev-section dev-section--ruled" aria-labelledby="traversal-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">04</span> / deterministic traversal
            </p>
            <h2 className="dev-h2" id="traversal-title">
              Stop guessing the DOM.{" "}
              <br />
              Walk the graph.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            A scraper sees one HTML document at a time. An agent on Grapheway sees
            stable ids, typed edges and a shortest path. The next request is
            deterministic, and the answer can carry its receipts.
          </p>
        </div>

        <div className="dev-versus">
          <article className="dev-versus__card dev-versus__card--bad">
            <div className="dev-versus__top">
              <span className="dev-badge dev-badge--bad">Legacy HTML scraping</span>
              <span className="dev-versus__tag">guesswork</span>
            </div>
            <h3>Fetch, strip, infer, repeat.</h3>
            <CrossList />
            <div className="dev-mini-terminal dev-mini-terminal--bad">
              <div className="dev-mini-terminal__bar">
                <span>agent / raw html</span>
                <span className="dev-badge dev-badge--bad">untyped</span>
              </div>
              <pre tabIndex={0}>
                <code>{`fetch("/docs/routing")
  → 184 KB HTML
  → 312 DOM nodes
  → model guesses 6 candidates
  → next page: repeat`}</code>
              </pre>
            </div>
            <p className="dev-versus__note">
              Brittle on markup changes. Expensive on tokens. Often blocked before
              the first byte.
            </p>
          </article>

          <div className="dev-versus__split" aria-hidden="true">
            <span>vs</span>
          </div>

          <article className="dev-versus__card dev-versus__card--good">
            <div className="dev-versus__top">
              <span className="dev-badge dev-badge--accent">Grapheway live graph</span>
              <span className="dev-versus__tag">deterministic</span>
            </div>
            <h3>Search, path, read, act.</h3>
            <CheckList />
            <div className="dev-mini-terminal dev-mini-terminal--good">
              <div className="dev-mini-terminal__bar">
                <span>agent / typed graph</span>
                <span className="dev-status dev-status--live">
                  <i aria-hidden="true" /> cited
                </span>
              </div>
              <pre tabIndex={0}>
                <code>{`graph_search("middleware")
  → 6 nodes
graph_path("/", "/guide/writing-middleware")
  → 2 hops, every edge cited
graph_node("/guide/writing-middleware")
  → markdown, no chrome
action("check_status", { serial })`}</code>
              </pre>
            </div>
            <div className="dev-versus__route" aria-label="Traversal route">
              <span>
                <SearchIcon size={12} /> graph_search
              </span>
              <ArrowRight size={12} />
              <span>
                <ArrowRight size={12} /> graph_path
              </span>
              <ArrowRight size={12} />
              <span>
                <CheckIcon size={12} /> action
              </span>
            </div>
          </article>
        </div>

        <div className="dev-proof">
          <div className="dev-proof__stat">
            <strong>28</strong>
            <span>average score / 100</span>
          </div>
          <p>
            We audited 30 of the documentation sites AI assistants read most. The
            average agent-readiness score was 28/100. None scored B or better. The
            gap is structure, not content.
          </p>
          <a href="/readiness/" className="dev-textlink">
            Open the readiness index
            <ExternalIcon size={12} />
          </a>
        </div>
      </div>
    </section>
  );
}
