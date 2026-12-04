import { DevCopy } from "./DevCopy";
import { GETTING_STARTED, SITE } from "./data";
import { ArrowRight, CheckIcon, ExternalIcon, TerminalIcon } from "./icons";

export function GetStarted() {
  return (
    <section className="dev-section dev-section--ruled" id="get-started" aria-labelledby="get-started-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> get started
            </p>
            <h2 className="dev-h2" id="get-started-title">
              Three steps.{" "}
              <br />
              One open door.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            Install the package, describe your site once, then mount the surface.
            The same config serves the graph, the manifest, the actions, MCP and
            the GEO tags.
          </p>
        </div>

        <div className="dev-steps">
          {GETTING_STARTED.map((step, index) => (
            <article className="dev-step" key={step.step}>
              <div className="dev-step__top">
                <span className="dev-step__n">{step.step}</span>
                <span className="dev-step__line" aria-hidden="true" />
                {index < GETTING_STARTED.length - 1 && (
                  <span className="dev-step__arrow" aria-hidden="true">
                    <ArrowRight size={13} />
                  </span>
                )}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>

              <div className="dev-step__command">
                <span aria-hidden="true">$</span>
                <code>{step.command}</code>
                <DevCopy
                  value={step.command}
                  label="Copy"
                  iconOnly
                  ariaLabel={`Copy: ${step.command}`}
                  className="dev-copy--quiet"
                />
              </div>

              <div className="dev-step__code">
                <div className="dev-step__code-bar">
                  <span>{index === 1 ? "grapheway.config.ts" : "terminal"}</span>
                  <TerminalIcon size={12} />
                </div>
                <pre tabIndex={0}>
                  <code>{step.code}</code>
                </pre>
              </div>

              <a href={step.href} className="dev-textlink dev-step__link">
                {step.link}
                <ArrowRight size={12} />
              </a>
            </article>
          ))}
        </div>

        <div className="dev-getstarted__foot">
          <div>
            <span>
              <CheckIcon size={13} /> Next.js, Express, Hono, node:http
            </span>
            <span>
              <CheckIcon size={13} /> Cloudflare Workers, Deno, Bun, static hosts
            </span>
            <span>
              <CheckIcon size={13} /> No account, no API key, no telemetry
            </span>
          </div>
          <a href="/setup/" className="dev-textlink">
            Let an agent set it up
            <ExternalIcon size={12} />
          </a>
        </div>

        <div className="dev-final-cta">
          <div className="dev-final-cta__mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <h3>Your site already knows its map. Publish it.</h3>
            <p>
              One config file, one handler, one open surface for every agent that
              speaks HTTP or MCP.
            </p>
          </div>
          <div className="dev-final-cta__actions">
            <DevCopy
              value="npm i grapheway"
              label="npm i grapheway"
              copiedLabel="Copied"
              ariaLabel="Copy the install command: npm i grapheway"
              className="dev-btn dev-btn--accent dev-copy--command"
            />
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              className="dev-btn dev-btn--ghost"
            >
              Star on GitHub
              <ExternalIcon size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
