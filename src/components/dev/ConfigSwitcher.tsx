"use client";

import { useState } from "react";
import { CodeCard } from "./CodeCard";
import { useTabKeys } from "./useTabKeys";
import { CodeIcon, LayersIcon, NodesIcon } from "./icons";

const TABS = [
  {
    id: "config",
    label: "grapheway.config.ts",
    filename: "grapheway.config.ts",
    badge: "config",
    code: `import type { GraphewayConfig } from "grapheway";

export const graphewayConfig: GraphewayConfig = {
  name: "Acme Gadgets",
  url: "https://acme.example",
  tagline: "API-powered gadgets for everyone",
  summary:
    "Acme Gadgets sells small, API-powered devices. Every product ships with an open HTTP API.",
  contact: { email: "hello@acme.example", protocol: "email" },
  capabilities: ["search", "mcp"],

  sections: [
    {
      title: "Getting Started",
      items: [
        { title: "Install the SDK", url: "/docs/install" },
        { title: "Quickstart", url: "/docs/quickstart" },
      ],
    },
  ],

  actions: [
    {
      name: "check_device_status",
      description: "Checks the online status of a device by serial.",
      inputSchema: {
        type: "object",
        properties: { serial: { type: "string" } },
        required: ["serial"],
      },
    },
  ],
};`,
  },
  {
    id: "servers",
    label: "Hono & Express",
    filename: "server.ts",
    badge: "adapter",
    code: `import { Hono } from "hono";
import { createGrapheway, toHonoHandler } from "grapheway/web";
import { graphewayConfig } from "./grapheway.config";

const agent = createGrapheway(graphewayConfig, {
  search: (q) => searchYourSite(q),
  getPageMarkdown: (path) => markdownFor(path),
  actions: {
    check_device_status: async ({ serial }) => queryDevice(serial),
  },
});

const app = new Hono();
app.all("*", toHonoHandler(agent.handler));
export default app;

// Express and node:http use the same handler.
// app.use(toExpressHandler(agent.handler));
// createServer(toNodeHandler(agent.handler)).listen(3000);`,
  },
  {
    id: "next",
    label: "Next.js",
    filename: "app/api/grapheway/route.ts",
    badge: "app router",
    code: `import { createGrapheway, toFetchHandler } from "grapheway/web";
import { graphewayConfig } from "../../../../grapheway.config";

const agent = createGrapheway(graphewayConfig);
const handler = toFetchHandler(agent.handler);

export const dynamic = "force-dynamic";
export const GET = handler;
export const POST = handler;
export const OPTIONS = handler;

// npx grapheway init also writes middleware.ts, which rewrites
// /.well-known/agent, /graph, /agent and /mcp to this one route.`,
  },
] as const;

type TabId = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((tab) => tab.id) as TabId[];

const FEATURES = [
  {
    title: "Typed nodes and edges",
    description:
      "Pages, sections and actions are nodes. Links and containment are edges. Every edge carries provenance and a confidence tag.",
    icon: <NodesIcon size={17} />,
  },
  {
    title: "Zero auto-derivation",
    description:
      "Nothing appears behind your back. You declare the graph, then override any node, edge or action. The runtime serves exactly what you wrote.",
    icon: <LayersIcon size={17} />,
  },
  {
    title: "Framework-agnostic core",
    description:
      "Zero dependencies. Node, Bun, Deno, browsers and edge runtimes. Adapters for Next.js, Hono, Express, node:http and Fetch.",
    icon: <CodeIcon size={17} />,
  },
] as const;

export function ConfigSwitcher() {
  const [tab, setTab] = useState<TabId>("config");
  const { onKeyDown, register } = useTabKeys(TAB_IDS, tab, setTab);
  const current = TABS.find((item) => item.id === tab)!;

  return (
    <section className="dev-section dev-section--ruled" id="protocol" aria-labelledby="protocol-title">
      <div className="dev-wrap">
        <div className="dev-split">
      <div className="dev-split__copy">
        <p className="dev-eyebrow">
          <span className="dev-eyebrow__slash">01</span> / knowledge graph
        </p>
        <h2 className="dev-h2" id="protocol-title">
          Pages become nodes.{" "}
          <br />
          Links become edges.
        </h2>
        <p className="dev-body">
          One config file describes what your site knows. Grapheway compiles it
          into a typed graph that agents can search, traverse and cite, with
          provenance on every route they take.
        </p>

        <div className="dev-feature-rows">
          {FEATURES.map((feature) => (
            <div className="dev-feature-row" key={feature.title}>
              <span className="dev-feature-row__icon">{feature.icon}</span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="dev-inline-stats" aria-label="Package facts">
          <span>
            <strong>0</strong> runtime dependencies
          </span>
          <span>
            <strong>6</strong> subpath exports
          </span>
          <span>
            <strong>4</strong> graph tools
          </span>
        </div>
      </div>

      <div className="dev-split__visual">
        <div className="dev-tabs" role="tablist" aria-label="Code examples">
          {TABS.map((item) => (
            <button
              key={item.id}
              ref={register(item.id)}
              type="button"
              role="tab"
              id={`code-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`code-panel-${item.id}`}
              tabIndex={tab === item.id ? 0 : -1}
              onClick={() => setTab(item.id)}
              onKeyDown={onKeyDown}
              className={`dev-tabs__tab ${tab === item.id ? "is-active" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id={`code-panel-${tab}`}
          aria-labelledby={`code-tab-${tab}`}
          className="dev-tabs__panel"
        >
          <CodeCard
            filename={current.filename}
            code={current.code}
            badge={current.badge}
            copyLabel="Copy code"
          />
        </div>
        <p className="dev-visual-note">
          <CodeIcon size={13} />
          Real imports, real adapters. The same handler runs on every surface.
        </p>
      </div>
        </div>
      </div>
    </section>
  );
}
