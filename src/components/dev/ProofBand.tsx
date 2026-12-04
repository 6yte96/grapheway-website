import { ArrowRight } from "./icons";

const STATS = [
  { value: "28", suffix: "/100", label: "average agent-readiness score" },
  { value: "30", suffix: "", label: "documentation sites audited" },
  { value: "0", suffix: "", label: "scored B or better" },
  { value: "0", suffix: "", label: "runtime dependencies" },
] as const;

export function ProofBand() {
  return (
    <section className="dev-proofband" aria-label="Measured results">
      <div className="dev-wrap dev-proofband__inner">
        <div className="dev-proofband__intro">
          <p className="dev-eyebrow">
            <span className="dev-eyebrow__slash">/</span> measured, not claimed
          </p>
          <p className="dev-proofband__line">
            A public audit of 30 documentation sites. The gap is structure, not
            content.
          </p>
          <a href="/readiness/" className="dev-textlink">
            Open the readiness index
            <ArrowRight size={12} />
          </a>
        </div>

        <ul className="dev-proofband__stats">
          {STATS.map((stat) => (
            <li key={stat.label}>
              <strong>
                {stat.value}
                {stat.suffix ? <small>{stat.suffix}</small> : null}
              </strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
