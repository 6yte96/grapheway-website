import { DevCopy } from "./DevCopy";
import { EXPORTS } from "./data";
import {
  DiscoveryIcon,
  GlobeIcon,
  LayersIcon,
  NodesIcon,
  ServerIcon,
  TerminalIcon,
} from "./icons";

const ICONS = {
  nodes: NodesIcon,
  server: ServerIcon,
  discovery: DiscoveryIcon,
  globe: GlobeIcon,
  layers: LayersIcon,
  terminal: TerminalIcon,
} as const;

export function ExportsGrid() {
  return (
    <section className="dev-section dev-section--ruled" id="exports" aria-labelledby="exports-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> one package, six subpath exports
            </p>
            <h2 className="dev-h2" id="exports-title">
              Everything you need, zero bloat.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            Import only the surface you need. The core has no runtime
            dependencies, and every subpath ships its own types.
          </p>
        </div>

        <div className="dev-exports">
          {EXPORTS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <article className="dev-export" key={item.path}>
                <div className="dev-export__top">
                  <span className="dev-export__icon">
                    <Icon size={17} />
                  </span>
                  <span className="dev-badge">{item.badge}</span>
                  <DevCopy
                    value={item.path}
                    label="Copy path"
                    iconOnly
                    ariaLabel={`Copy the ${item.path} import path`}
                    className="dev-copy--quiet dev-export__copy"
                  />
                </div>
                <code className="dev-export__path">{item.path}</code>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="dev-export__foot">
                  <code>{item.footer}</code>
                </div>
              </article>
            );
          })}
        </div>

        <p className="dev-exports__note">
          The runtime also injects JSON-LD and Open Graph into <code>&lt;head&gt;</code>{" "}
          with <code>injectHead()</code>. MCP and head injection are not separate
          packages: both ship in <code>grapheway/web</code>, and the same handler
          serves <code>/mcp</code>.
        </p>
      </div>
    </section>
  );
}
