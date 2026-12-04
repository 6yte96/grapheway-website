import { FAQS, SITE } from "./data";
import { ArrowRight, ExternalIcon, PlusIcon } from "./icons";

export function FAQ() {
  return (
    <section className="dev-section dev-section--ruled" id="faq" aria-labelledby="faq-title">
      <div className="dev-wrap">
        <div className="dev-faq">
          <div className="dev-faq__aside">
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> technical faq
            </p>
            <h2 className="dev-h2" id="faq-title">
              The questions{" "}
              <br />
              engineers ask first.
            </h2>
            <p className="dev-body">
              Short answers, with the real endpoints and limits. If something is
              missing, the docs and the source are one click away.
            </p>

            <div className="dev-faq__links">
              <a href="/docs/" className="dev-textlink">
                Read the docs
                <ArrowRight size={12} />
              </a>
              <a href="/setup/" className="dev-textlink">
                Agent setup prompt
                <ArrowRight size={12} />
              </a>
              <a
                href={SITE.security}
                target="_blank"
                rel="noreferrer"
                className="dev-textlink"
              >
                Security policy
                <ExternalIcon size={12} />
              </a>
            </div>
          </div>

          <div className="dev-faq__list">
            {FAQS.map((item, index) => (
              <details
                key={item.question}
                className="dev-faq__item"
                name="grapheway-faq"
                open={index === 0}
              >
                <summary>
                  <span className="dev-faq__num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="dev-faq__q">{item.question}</span>
                  <span className="dev-faq__icon" aria-hidden="true">
                    <PlusIcon size={15} />
                  </span>
                </summary>
                <div className="dev-faq__a">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
