"use client";

import { useState } from "react";
import { CodeCard } from "./CodeCard";
import { SITE, SURFACES } from "./data";
import {
  ArrowRight,
  CheckIcon,
  DiscoveryIcon,
  FileTextIcon,
  GlobeIcon,
  LayersIcon,
  NodesIcon,
  ServerIcon,
} from "./icons";

const ICONS = {
  discovery: DiscoveryIcon,
  graph: NodesIcon,
  agent: GlobeIcon,
  mcp: ServerIcon,
  head: FileTextIcon,
} as const;

export function Architecture() {
  const [active, setActive] = useState<(typeof SURFACES)[number]["id"]>("discovery");
  const surface = SURFACES.find((item) => item.id === active)!;
  const Icon = ICONS[active];

  return (
    <section className="dev-section dev-section--ruled" id="endpoints" aria-labelledby="endpoints-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">02</span> / protocol surface
            </p>
            <h2 className="dev-h2" id="endpoints-title">
              One config.{" "}
              <br />
              Five clean surfaces.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            The runtime mounts every surface at once, from the same config. No
            separate SDK, no second deploy, no vendor endpoint. An agent can start
            at the discovery card and end at a typed action without guessing.
          </p>
        </div>

        <div className="dev-arch">
          <div className="dev-arch__source">
            <div className="dev-arch__source-top">
              <span className="dev-file-dot" aria-hidden="true" />
              <span>grapheway.config.ts</span>
              <span className="dev-badge dev-badge--accent">source</span>
            </div>
            <div className="dev-arch__source-code" aria-hidden="true">
              <span>
                <i>name</i> <b>Acme Gadgets</b>
              </span>
              <span>
                <i>sections</i> <b>4</b>
              </span>
              <span>
                <i>actions</i> <b>6</b>
              </span>
              <span>
                <i>capabilities</i> <b>graph, mcp</b>
              </span>
            </div>
            <div className="dev-arch__source-foot">
              <CheckIcon size={13} />
              typed, versioned, overridable
            </div>
          </div>

          <div className="dev-arch__connector" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="dev-arch__surfaces" role="group" aria-label="Protocol surfaces">
            {SURFACES.map((item) => {
              const SurfaceIcon = ICONS[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`dev-surface ${active === item.id ? "is-active" : ""}`}
                  onClick={() => setActive(item.id)}
                  aria-pressed={active === item.id}
                >
                  <span className="dev-surface__icon">
                    <SurfaceIcon size={16} />
                  </span>
                  <span className="dev-surface__body">
                    <span className="dev-surface__topline">
                      <span className="dev-method">{item.method}</span>
                      <code>{item.route}</code>
                      <span className="dev-surface__title">{item.title}</span>
                    </span>
                    <span className="dev-surface__blurb">{item.blurb}</span>
                  </span>
                  <span className="dev-surface__arrow" aria-hidden="true">
                    <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dev-arch__foot">
          <span className="dev-arch__foot-label">
            <LayersIcon size={13} />
            plus optional
          </span>
          <p>
            <code>grapheway/compat</code> adds <code>llms.txt</code>,{" "}
            <code>robots.txt</code> and <code>sitemap.xml</code> from the same
            config. Mount it only when you want the legacy files.
          </p>
          <a href="#protocol" className="dev-textlink">
            See the compat module
            <ArrowRight size={12} />
          </a>
        </div>

        <div className="dev-arch__detail">
          <div className="dev-arch__detail-copy">
            <span className="dev-arch__detail-icon">
              <Icon size={18} />
            </span>
            <div>
              <span className="dev-label">
                {surface.method} {surface.route}
              </span>
              <h3>{surface.title}</h3>
              <p>{surface.blurb}</p>
            </div>
            <a
              href={`${SITE.docs}`}
              className="dev-textlink dev-arch__detail-link"
            >
              Read the docs
              <ArrowRight size={12} />
            </a>
          </div>
          <CodeCard
            filename={`${surface.method.toLowerCase()} ${surface.route}`}
            code={surface.code}
            badge="response"
            copyLabel="Copy response"
            className="dev-code--detail"
          />
        </div>
      </div>
    </section>
  );
}
