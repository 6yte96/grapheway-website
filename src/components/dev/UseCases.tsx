"use client";

import { useState } from "react";
import { USE_CASES } from "./data";
import { DevCopy } from "./DevCopy";
import { ArrowRight } from "./icons";

export function UseCases() {
  const [active, setActive] = useState(0);
  const current = USE_CASES[active];

  return (
    <section className="dev-section dev-section--ruled" id="use-cases" aria-labelledby="use-cases-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <h2 className="dev-h2" id="use-cases-title">
              One graph.
              <span className="juice-accent-line">Many front doors.</span>
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            The same primitives cover docs, commerce, APIs and agent tooling.
            These are implementation patterns, not customer claims.
          </p>
        </div>

        <div className="dev-cases">
          <div className="dev-cases__nav" role="group" aria-label="Use cases">
            {USE_CASES.map((item, index) => (
              <button
                key={item.title}
                type="button"
                className={`dev-cases__navitem ${active === index ? "is-active" : ""}`}
                onClick={() => setActive(index)}
                aria-pressed={active === index}
              >
                <span className="dev-cases__navcopy">
                  <span className="dev-cases__category">{item.category}</span>
                  <span className="dev-cases__navtitle">{item.title}</span>
                </span>
                <ArrowRight size={14} />
              </button>
            ))}
          </div>

          <article className="dev-cases__panel" aria-live="polite">
            <div className="dev-cases__panel-top">
              <span className="dev-badge dev-badge--accent">{current.category}</span>
              <DevCopy
                value={current.footer}
                label="Copy path"
                iconOnly
                ariaLabel={`Copy ${current.title} path`}
                className="dev-copy--quiet"
              />
            </div>

            <h3>{current.title}</h3>
            <p>{current.description}</p>

            <div className="dev-cases__flow" aria-label="Flow">
              {current.flow.map((step, index) => (
                <span className="dev-cases__flow-item" key={step}>
                  <span className="dev-cases__flow-step">{step}</span>
                  {index < current.flow.length - 1 && (
                    <ArrowRight size={11} className="dev-cases__flow-arrow" />
                  )}
                </span>
              ))}
            </div>

            <div className="dev-cases__code">
              <code>{current.footer}</code>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
