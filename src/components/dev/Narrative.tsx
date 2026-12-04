import { ArrowRight, CheckIcon, GraphMark, SparkIcon } from "./icons";

const BLOCKS = [
  {
    n: "01",
    title: "Stop scraping the web.",
    body: "An assistant that needs an answer still downloads HTML, strips the navigation, ads and scripts, guesses which parts matter, and repeats the whole process for the next page. The site already knows its own structure. Grapheway lets it say so.",
    visual: (
      <div className="dev-narrative__steps" aria-hidden="true">
        <span>fetch HTML</span>
        <i>→</i>
        <span>strip chrome</span>
        <i>→</i>
        <span className="is-bad">guess</span>
      </div>
    ),
  },
  {
    n: "02",
    title: "Authors own the graph.",
    body: "Passive inference is replaced with intent. You declare nodes, edges, pages and actions. Every edge carries provenance and a confidence tag, so an agent can tell ground truth from a best guess.",
    visual: (
      <div className="dev-narrative__chips" aria-hidden="true">
        <span className="is-extracted">
          <CheckIcon size={11} /> extracted
        </span>
        <span className="is-inferred">inferred</span>
        <span className="is-ambiguous">ambiguous</span>
      </div>
    ),
  },
  {
    n: "03",
    title: "One surface for every agent.",
    body: "Discovery, a versioned graph API, a manifest, MCP tools and markdown resources come from one config. No vendor SDK, no per-agent integration, no fee. Claude, Cursor and VS Code all read the same surface.",
    visual: (
      <div className="dev-narrative__agents" aria-hidden="true">
        <span>Claude</span>
        <span>Cursor</span>
        <span>VS Code</span>
        <i>→</i>
        <span className="is-accent">/mcp</span>
      </div>
    ),
  },
] as const;

export function Narrative() {
  return (
    <section className="dev-section dev-section--ruled dev-narrative" id="why" aria-labelledby="why-title">
      <div className="dev-wrap">
        <div className="dev-narrative__grid">
          <div className="dev-narrative__aside">
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> why we built grapheway
            </p>
            <h2 className="dev-h2" id="why-title">
              The web should{" "}
              <br />
              describe itself.
            </h2>
            <p className="dev-body">
              Agents are becoming the first reader of every docs page, product
              page and API reference. The least we can do is give them a map
              instead of a pile of markup.
            </p>

            <div className="dev-narrative__quote">
              <GraphMark size={18} />
              <blockquote>
                “AI assistants should read your website like a map, not guess at a
                pile of HTML.”
              </blockquote>
              <span>Grapheway README</span>
            </div>

            <a href="#protocol" className="dev-textlink">
              Read the protocol
              <ArrowRight size={13} />
            </a>
          </div>

          <div className="dev-narrative__blocks">
            {BLOCKS.map((block) => (
              <article className="dev-narrative__block" key={block.n}>
                <div className="dev-narrative__block-head">
                  <span className="dev-narrative__n">{block.n}</span>
                  <span className="dev-narrative__rule" aria-hidden="true" />
                  <span className="dev-narrative__kicker">
                    <SparkIcon size={12} /> principle
                  </span>
                </div>
                <h3>{block.title}</h3>
                <p>{block.body}</p>
                {block.visual}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
