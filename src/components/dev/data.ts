import { PROJECT_CONFIG } from "@/config";

const version = PROJECT_CONFIG.meta.version.replace(/\s*\(Beta\)$/i, "");

export const SITE = {
  name: "Grapheway",
  wordmark: "grapheway",
  version,
  status: "Beta",
  license: "GPL-3.0",
  site: "https://grapheway.6yte96.me/",
  github: "https://github.com/6yte96/grapheway",
  npm: "https://www.npmjs.com/package/grapheway",
  docs: "/docs/",
  externalDocs: "https://6yte96.github.io/grapheway/",
  versionJson: "https://grapheway.6yte96.me/version.json",
  changelog:
    "https://github.com/6yte96/grapheway/blob/main/CHANGELOG.md",
  security:
    "https://github.com/6yte96/grapheway/blob/main/SECURITY.md",
  whitepaper:
    "https://github.com/6yte96/grapheway/blob/main/docs/whitepaper.md",
  readiness: "/readiness/",
  adopters: "/adopters/",
  releases: "/releases/",
  blog: "/blog/",
  setup: "/setup/",
  issues: "https://github.com/6yte96/grapheway/issues",
  mcpRegistry:
    "https://registry.modelcontextprotocol.io/?q=grapheway",
  hostedMcp:
    "https://grapheway-mcp.usmani3923.workers.dev/mcp?url=https://expressjs.com",
};

export const NAV_LINKS = [
  { label: "Protocol", href: "#protocol" },
  { label: "Endpoints", href: "#endpoints" },
  { label: "Probe", href: "#probe" },
  { label: "Docs", href: "/docs/" },
  { label: "Compare", href: "#compare" },
] as const;

export const ECOSYSTEM = [
  { label: "Node", note: "20+" },
  { label: "Bun", note: "1.x" },
  { label: "Deno", note: "edge" },
  { label: "Next.js", note: "app router" },
  { label: "Hono", note: "middleware" },
  { label: "Express", note: "middleware" },
  { label: "Claude", note: "MCP" },
  { label: "Cursor", note: "MCP" },
] as const;

export const QUICKSTART = {
  owner: {
    label: "Site owners",
    command: "npm i grapheway",
    note: "Zero runtime dependencies. Node 20+, Bun, Deno, browsers and edge runtimes.",
    secondary: "npx grapheway init",
    secondaryNote: "Detects your framework and mounts the surface.",
  },
  agent: {
    label: "For agents",
    command: "npx grapheway probe <url>",
    note: "No site involvement. Point it at any public docs, API or legacy site.",
    secondary: "npx grapheway probe https://expressjs.com --no-serve",
    secondaryNote: "Export graph.json and config.json without serving.",
  },
} as const;

export const CONSOLE_KPI = [
  { label: "Typed Nodes", value: "1,195", note: "page + section nodes" },
  { label: "Graph Edges", value: "3,914", note: "typed + provenance tagged" },
  { label: "Exposed Actions", value: "4", note: "built in, plus yours" },
  { label: "Scrape Overhead", value: "0%", note: "structured JSON, no DOM guessing" },
] as const;

export type DemoNode = {
  id: string;
  label: string;
  type: "page" | "section" | "entity";
  x: number;
  y: number;
  meta: string;
};

export type DemoEdge = {
  from: string;
  to: string;
  type: string;
  confidence: "extracted" | "inferred";
  note: string;
};

/**
 * A curated view of a real probe. The counts in CONSOLE_KPI come from a
 * 2026-12-04 `grapheway probe https://expressjs.com` run with 50 pages.
 */
export const DEMO_GRAPH = {
  source: "expressjs.com",
  root: "https://expressjs.com",
  nodes: [
    {
      id: "root",
      label: "Express.js",
      type: "page",
      x: 50,
      y: 46,
      meta: "https://expressjs.com",
    },
    {
      id: "guides",
      label: "Guides",
      type: "section",
      x: 25,
      y: 20,
      meta: "/en/guide",
    },
    {
      id: "routing",
      label: "Routing",
      type: "page",
      x: 16,
      y: 60,
      meta: "/en/guide/routing",
    },
    {
      id: "middleware",
      label: "Writing middleware",
      type: "page",
      x: 28,
      y: 78,
      meta: "/en/guide/writing-middleware",
    },
    {
      id: "api",
      label: "API reference",
      type: "page",
      x: 82,
      y: 24,
      meta: "/en/4x/api",
    },
    {
      id: "blog",
      label: "Express blog",
      type: "page",
      x: 80,
      y: 68,
      meta: "/en/blog",
    },
    {
      id: "actions",
      label: "check_status",
      type: "entity",
      x: 78,
      y: 86,
      meta: "custom action entity",
    },
  ] satisfies DemoNode[],
  edges: [
    {
      from: "root",
      to: "guides",
      type: "is_part_of",
      confidence: "extracted",
      note: "Declared in the site config",
    },
    {
      from: "guides",
      to: "routing",
      type: "links_to",
      confidence: "extracted",
      note: "Navigation link on /en/guide",
    },
    {
      from: "guides",
      to: "middleware",
      type: "links_to",
      confidence: "extracted",
      note: "Navigation link on /en/guide",
    },
    {
      from: "root",
      to: "api",
      type: "links_to",
      confidence: "extracted",
      note: "Navigation link on /",
    },
    {
      from: "root",
      to: "blog",
      type: "links_to",
      confidence: "inferred",
      note: "Deduped content link",
    },
    {
      from: "root",
      to: "actions",
      type: "exposes",
      confidence: "extracted",
      note: "check_status is available over HTTP and MCP",
    },
  ] satisfies DemoEdge[],
};

export type ToolName =
  | "graph_node"
  | "graph_neighbors"
  | "graph_search"
  | "graph_path";

export const MCP_TOOLS = [
  {
    name: "graph_node",
    description: "Read a node and its properties by id.",
    args: '{ "id": "/en/guide/routing" }',
  },
  {
    name: "graph_neighbors",
    description: "List the edges touching a node.",
    args: '{ "id": "/en/guide/routing", "direction": "both" }',
  },
  {
    name: "graph_search",
    description: "Rank nodes by a text query.",
    args: '{ "query": "middleware" }',
  },
  {
    name: "graph_path",
    description: "Shortest path between two nodes, with provenance.",
    args: '{ "from": "/", "to": "/en/guide/writing-middleware" }',
  },
] as const;

export const ACTIONS = [
  {
    name: "get_site_info",
    description: "Site name, tagline, summary and contact.",
    kind: "built-in",
    input: "{}",
    result: `{
  "name": "Express.js",
  "tagline": "Node.js web application framework",
  "contact": { "url": "https://expressjs.com" }
}`,
  },
  {
    name: "check_status",
    description: "Checks the online status of a device by serial.",
    kind: "custom",
    input: '{ "serial": "WB-0001" }',
    result: `{ "serial": "WB-0001", "status": "online" }`,
  },
  {
    name: "checkout",
    description: "Creates a checkout session. Guarded by authorize().",
    kind: "guarded",
    input: '{ "sku": "NEO-01", "qty": 1 }',
    result: `{ "checkoutId": "cs_demo_1", "status": "created" }`,
  },
  {
    name: "query",
    description: "Runs a bounded query against your own data.",
    kind: "custom",
    input: '{ "q": "middleware" }',
    result: `{ "q": "middleware", "hits": 6 }`,
  },
] as const;

export type ActionName = (typeof ACTIONS)[number]["name"];

export const SURFACES = [
  {
    id: "discovery",
    route: "/.well-known/agent",
    method: "GET",
    title: "Discovery card",
    blurb:
      "An A2A-style card that tells an agent what the site exposes, how to authenticate and where to go next.",
    code: `{
  "protocol": "grapheway",
  "version": "0.4.0",
  "name": "Acme Gadgets",
  "capabilities": ["graph", "mcp", "actions"],
  "endpoints": {
    "graph": "/graph/v1",
    "manifest": "/agent",
    "mcp": "/mcp"
  },
  "auth": "open"
}`,
  },
  {
    id: "graph",
    route: "/graph/v1",
    method: "GET",
    title: "Knowledge graph",
    blurb:
      "Versioned JSON for nodes, edges, search and shortest paths. Every edge carries provenance and confidence.",
    code: `{
  "nodes": 1195,
  "edges": 3914,
  "provenance": {
    "config": 6,
    "section": 1052,
    "link": 2816,
    "derived": 40
  },
  "confidence": {
    "extracted": 2816,
    "inferred": 1098,
    "ambiguous": 0
  }
}`,
  },
  {
    id: "agent",
    route: "/agent",
    method: "GET",
    title: "Agent manifest",
    blurb:
      "Site info, curated sections and declared actions. POST to /agent/action to run one.",
    code: `{
  "info": { "name": "Acme Gadgets" },
  "sections": [
    { "title": "Getting Started", "items": 4 }
  ],
  "actions": [
    "get_site_info",
    "list_sections",
    "get_page",
    "search_content"
  ]
}`,
  },
  {
    id: "mcp",
    route: "/mcp",
    method: "POST",
    title: "Native MCP",
    blurb:
      "Streamable HTTP MCP with graph tools, your actions as tools and page content as markdown resources.",
    code: `{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      "graph_node",
      "graph_neighbors",
      "graph_search",
      "graph_path"
    ]
  }
}`,
  },
  {
    id: "head",
    route: "<head>",
    method: "GEO",
    title: "JSON-LD + Open Graph",
    blurb:
      "injectHead() adds Schema.org JSON-LD, Open Graph and semantic metadata to the pages humans already read.",
    code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Acme Gadgets",
  "url": "https://acme.example"
}
</script>`,
  },
] as const;

export const EXPORTS = [
  {
    path: "grapheway",
    badge: "CORE",
    title: "Core graph engine & schema",
    description:
      "Typed nodes, edges, properties, versioning, live patches, structural diffs, discovery and JSON-LD serialization.",
    footer: "import { buildGraph, buildDiscovery } from \"grapheway\"",
    icon: "nodes" as const,
  },
  {
    path: "grapheway/web",
    badge: "MCP + HEAD",
    title: "Native MCP server surface",
    description:
      "The drop-in runtime: /mcp, /graph/v1, /agent, the graph viewer, SSE events and injectHead() for JSON-LD and Open Graph. Adapters for Node, Express, Hono, Fetch and edge runtimes.",
    footer: "import { createGrapheway, injectHead } from \"grapheway/web\"",
    icon: "server" as const,
  },
  {
    path: "grapheway/agent",
    badge: "CLIENT",
    title: "Discovery card & typed client",
    description:
      "A typed GraphewayClient for discovery, node reads, neighbors, search, path, traversal, page markdown and action calls.",
    footer: "import { GraphewayClient } from \"grapheway/agent\"",
    icon: "discovery" as const,
  },
  {
    path: "grapheway/probe",
    badge: "CRAWLER",
    title: "Zero-setup graph crawler",
    description:
      "Crawl any public site same-origin, respect robots.txt, extract headings, links and OpenAPI into a tagged graph, then serve or export it.",
    footer: "import { probeSite, exportProbed } from \"grapheway/probe\"",
    icon: "globe" as const,
  },
  {
    path: "grapheway/compat",
    badge: "LEGACY",
    title: "Decoupled legacy files",
    description:
      "Generate llms.txt, agents.txt, agents.json, robots.txt and sitemap.xml at runtime or at build time. Fully optional.",
    footer: "import { compatHandler } from \"grapheway/compat\"",
    icon: "layers" as const,
  },
  {
    path: "grapheway/cli",
    badge: "CLI",
    title: "Init, probe, gateway, audit",
    description:
      "One command detects the framework and mounts the surface. Also ships probe, gateway, mcp-config, serve, audit, badge and generate.",
    footer: "npx grapheway init",
    icon: "terminal" as const,
  },
] as const;

export const USE_CASE_FILTERS = [
  "All",
  "Documentation",
  "E-Commerce",
  "Developer APIs",
  "SaaS Apps",
  "Agent Tooling",
] as const;

export const USE_CASES = [
  {
    category: "Documentation",
    title: "Docs knowledge graph",
    description:
      "Pages and sections become typed nodes. Agents run graph_search and graph_path instead of guessing which nav link matters.",
    footer: "graph_search → graph_path → get_page",
    tag: "GRAPH",
  },
  {
    category: "E-Commerce",
    title: "Agentic checkout action",
    description:
      "One checkout handler, exposed identically over HTTP and MCP, with authorize, body limits, timeouts and an audit hook.",
    footer: "POST /agent/action, tools/call",
    tag: "ACTIONS",
  },
  {
    category: "Developer APIs",
    title: "Legacy docs probe",
    description:
      "Point probe at a docs site that will never install anything. Serve the same surface locally or export graph.json and config.json.",
    footer: "npx grapheway probe <url>",
    tag: "PROBE",
  },
  {
    category: "SaaS Apps",
    title: "Multi-framework middleware",
    description:
      "The same handler behind Next.js, Hono, Express, node:http or a Fetch runtime. Mount once, keep your stack.",
    footer: "toFetchHandler, toHonoHandler, toExpressHandler",
    tag: "ADAPTERS",
  },
  {
    category: "Agent Tooling",
    title: "MCP tool surface",
    description:
      "Claude, Cursor and VS Code get graph tools, your actions and page markdown as native MCP resources. Streamable HTTP or stdio.",
    footer: "POST /mcp, npx grapheway mcp",
    tag: "MCP",
  },
  {
    category: "Developer APIs",
    title: "Static host compat",
    description:
      "For hosts that cannot run code, generate llms.txt, robots.txt and sitemap.xml from the same config. No runtime required.",
    footer: "grapheway generate --out public",
    tag: "COMPAT",
  },
] as const;

export const COMPARE_ROWS = [
  {
    capability: "Live typed nodes and edges",
    grapheway: "yes",
    scraper: "no",
    llms: "no",
    rag: "partial",
  },
  {
    capability: "Native MCP and HTTP actions",
    grapheway: "yes",
    scraper: "no",
    llms: "no",
    rag: "no",
  },
  {
    capability: "Zero-setup legacy probe",
    grapheway: "yes",
    scraper: "no",
    llms: "no",
    rag: "no",
  },
  {
    capability: "Author-controlled overrides",
    grapheway: "yes",
    scraper: "no",
    llms: "partial",
    rag: "partial",
  },
  {
    capability: "Zero dependencies",
    grapheway: "yes",
    scraper: "varies",
    llms: "yes",
    rag: "no",
  },
] as const;

export const FAQS = [
  {
    question: "Which runtimes are supported?",
    answer:
      "The core is zero-dependency TypeScript and runs on Node 20+, Bun, Deno, browsers and edge runtimes. Each subpath ships its own ESM bundle and type declarations, so you import only what you use.",
  },
  {
    question: "Which frameworks have adapters?",
    answer:
      "grapheway/web ships adapters for Next.js App Router, Express, Hono, node:http and the Web-standard Fetch API, which covers Cloudflare Workers, Deno and Bun. Static hosts can use grapheway/compat or grapheway generate. npx grapheway init detects the framework, writes grapheway.config.ts and mounts the surface. Existing pages, routing and content stay where they are.",
  },
  {
    question: "How does grapheway probe work without site involvement?",
    answer:
      "probe crawls public pages same-origin, respects robots.txt, extracts navigation, headings, links and OpenAPI specs, then tags every edge as extracted, inferred or ambiguous. It can serve the result locally as the full agent surface or export graph.json and config.json. Probed graphs carry their source URL and capture time, so an agent can disclose that it read a snapshot.",
  },
  {
    question: "What stops an agent from doing something dangerous?",
    answer:
      "Actions are opt-in. The authorize hook runs before every action and can return false or a status and reason, which produces 401 or 403. Rate limiting, maxBodyBytes, actionTimeoutMs and maxConcurrentActions bound the surface, and onAction is an audit hook that stores nothing by default. MCP tool failures return isError results, not protocol errors.",
  },
  {
    question: "Does it work with Claude, Cursor and VS Code?",
    answer:
      "Yes. /mcp is a spec-aligned Model Context Protocol streamable HTTP endpoint with graph tools, your actions and markdown resources. For local clients, grapheway mcp runs a stdio server over newline-delimited JSON-RPC. The package is also listed in the Official MCP Registry as io.github.6yte96/grapheway.",
  },
  {
    question: "What is the license, and does it cost anything?",
    answer:
      "GPL-3.0. There is no account, no API key, no paid crawler and no telemetry. The package is free on npm and the runtime is yours to host. The hosted demo exists for zero-install trials and is rate-limited, not required.",
  },
] as const;

export const GETTING_STARTED = [
  {
    step: "01",
    title: "Install",
    description:
      "One dependency-free package across Node, Bun, Deno and browsers. Import only the subpath you need.",
    command: "npm i grapheway",
    code: `# or
bun add grapheway
pnpm add grapheway`,
    href: "#protocol",
    link: "See the six exports",
  },
  {
    step: "02",
    title: "Describe your site",
    description:
      "Declare typed nodes, edges and actions in one config file. Nothing is auto-derived behind your back.",
    command: "npx grapheway init",
    code: `// grapheway.config.ts
export const graphewayConfig = {
  name: "Acme Gadgets",
  url: "https://acme.example",
  sections: [/* ... */],
  actions: [/* ... */],
};`,
    href: "#protocol",
    link: "Open the config example",
  },
  {
    step: "03",
    title: "Mount and connect",
    description:
      "Serve /mcp and /.well-known/agent. Point Claude, Cursor, VS Code or any MCP client at your site.",
    command: "npx grapheway audit https://your-site.com",
    code: `// paste into any MCP client
{
  "mcpServers": {
    "grapheway": { "url": "https://acme.example/mcp" }
  }
}`,
    href: "#endpoints",
    link: "Inspect the surfaces",
  },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: "Protocol",
    links: [
      { label: "Knowledge graph", href: "#protocol" },
      { label: "Five surfaces", href: "#endpoints" },
      { label: "Agent probe", href: "#probe" },
      { label: "Compare", href: "#compare" },
      { label: "Get started", href: "#get-started" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs/" },
      { label: "Agent setup", href: "/setup/" },
      { label: "Readiness index", href: "/readiness/" },
      { label: "Adoption index", href: "/adopters/" },
      { label: "Releases", href: "/releases/" },
      { label: "Writing", href: "/blog/" },
    ],
  },
  {
    title: "Package",
    links: [
      { label: "npm: grapheway", href: SITE.npm },
      { label: "github.com/6yte96/grapheway", href: SITE.github },
      { label: "6yte96.github.io/grapheway", href: SITE.externalDocs },
      { label: "version.json", href: SITE.versionJson },
      { label: "CHANGELOG", href: SITE.changelog },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Security policy", href: SITE.security },
      { label: "MCP Registry", href: SITE.mcpRegistry },
      { label: "White paper", href: SITE.whitepaper },
      { label: "GitHub issues", href: SITE.issues },
      { label: "License, GPL-3.0", href: `${SITE.github}/blob/main/LICENSE` },
    ],
  },
] as const;

export const PROBE_SAMPLE = {
  url: "https://expressjs.com",
  name: "Express.js",
  pages: 50,
  headings: 1052,
  edges: 3914,
  extracted: 2816,
  inferred: 1098,
  api: 0,
  captured: "2026-12-04",
  nodes: 1195,
} as const;
