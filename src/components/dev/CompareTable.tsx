import { COMPARE_ROWS } from "./data";
import { ArrowRight, CheckIcon, CloseIcon } from "./icons";

type Mark = "yes" | "no" | "partial" | "varies";

const LABEL: Record<Mark, string> = {
  yes: "Yes",
  no: "No",
  partial: "Partial",
  varies: "Varies",
};

function Cell({ mark }: { mark: Mark }) {
  return (
    <span className={`dev-mark dev-mark--${mark}`}>
      {mark === "yes" ? (
        <CheckIcon size={14} />
      ) : mark === "no" ? (
        <CloseIcon size={14} />
      ) : (
        <span className="dev-mark__dash" aria-hidden="true">
          {mark === "varies" ? "±" : "~"}
        </span>
      )}
      <span className="dev-sr-only">{LABEL[mark]}</span>
    </span>
  );
}

export function CompareTable() {
  return (
    <section className="dev-section dev-section--ruled" id="compare" aria-labelledby="compare-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> compare approaches
            </p>
            <h2 className="dev-h2" id="compare-title">
              Same job.{" "}
              <br />
              Less guessing.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            Scrapers, static files and custom crawlers each solve part of the
            problem. Only one of them gives an agent a live, typed surface it can
            traverse and act on without a bespoke integration.
          </p>
        </div>

        <div
          className="dev-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Capability comparison table"
        >
          <table className="dev-table">
            <caption className="dev-sr-only">
              Capability comparison between Grapheway, HTML web scrapers, static
              llms.txt and custom RAG crawlers.
            </caption>
            <thead>
              <tr>
                <th scope="col" className="dev-table__cap">
                  Capability
                </th>
                <th scope="col" className="dev-table__us">
                  <span className="dev-table__brand">
                    <span className="dev-table__brand-dot" aria-hidden="true" />
                    Grapheway
                  </span>
                  <span className="dev-table__badge">open protocol</span>
                </th>
                <th scope="col">HTML web scrapers</th>
                <th scope="col">Static llms.txt</th>
                <th scope="col">Custom RAG crawlers</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  <td className="dev-table__us">
                    <Cell mark={row.grapheway as Mark} />
                  </td>
                  <td>
                    <Cell mark={row.scraper as Mark} />
                  </td>
                  <td>
                    <Cell mark={row.llms as Mark} />
                  </td>
                  <td>
                    <Cell mark={row.rag as Mark} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="dev-table__foot">
          <div className="dev-legend">
            <span>
              <CheckIcon size={12} /> supported
            </span>
            <span>
              <span aria-hidden="true">~</span> partial
            </span>
            <span>
              <CloseIcon size={12} /> not supported
            </span>
          </div>
          <a href="#get-started" className="dev-btn dev-btn--accent dev-btn--sm">
            Install Grapheway
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
