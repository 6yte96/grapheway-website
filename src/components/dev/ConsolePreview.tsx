"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ACTIONS,
  CONSOLE_KPI,
  DEMO_GRAPH,
  MCP_TOOLS,
  SITE,
  type ActionName,
} from "./data";
import { DevCopy } from "./DevCopy";
import {
  AlertIcon,
  BoltIcon,
  CheckIcon,
  ChevronDown,
  ClockIcon,
  CursorIcon,
  DiscoveryIcon,
  FileTextIcon,
  LayersIcon,
  LockIcon,
  NodesIcon,
  PlayIcon,
  RefreshIcon,
  SearchIcon,
  ServerIcon,
  SparkIcon,
  WifiOffIcon,
} from "./icons";
import { useOnlineStatus } from "./useOnlineStatus";

type View = "discovery" | "graph" | "mcp" | "actions" | "compat";
type LogState = "ok" | "denied" | "error";
type LogEntry = {
  id: number;
  source: "Claude" | "Cursor";
  tool: string;
  args: string;
  result: string;
  state: LogState;
  time: string;
};

const INITIAL_LOGS: LogEntry[] = [
  {
    id: 1,
    source: "Claude",
    tool: "graph_search",
    args: '{ "query": "middleware" }',
    result: "6 nodes, top: Writing middleware",
    state: "ok",
    time: "12:04:18",
  },
  {
    id: 2,
    source: "Cursor",
    tool: "graph_path",
    args: '{ "from": "/", "to": "/en/guide/routing" }',
    result: "2 hops, root → guides → routing",
    state: "ok",
    time: "12:04:21",
  },
  {
    id: 3,
    source: "Claude",
    tool: "graph_node",
    args: '{ "id": "/en/guide/routing" }',
    result: "node found, 4 edges",
    state: "ok",
    time: "12:04:24",
  },
];

const VIEWS: { id: View; label: string; icon: React.ReactNode; meta: string }[] = [
  { id: "discovery", label: "Discovery", icon: <DiscoveryIcon size={15} />, meta: "card" },
  { id: "graph", label: "Graph Explorer", icon: <NodesIcon size={15} />, meta: "1,195" },
  { id: "mcp", label: "MCP Surface", icon: <ServerIcon size={15} />, meta: "4 tools" },
  { id: "actions", label: "Actions", icon: <BoltIcon size={15} />, meta: "4" },
  { id: "compat", label: "Compat", icon: <LayersIcon size={15} />, meta: "optional" },
];

const TOOL_RESULTS: Record<string, { result: string; node: string }> = {
  graph_search: {
    result: "6 nodes, top: Writing middleware",
    node: "middleware",
  },
  graph_path: {
    result: "2 hops, root → guides → routing",
    node: "routing",
  },
  graph_node: {
    result: "node found, 4 edges",
    node: "routing",
  },
  graph_neighbors: {
    result: "4 edges, 2 extracted, 2 inferred",
    node: "routing",
  },
};

function clock(): string {
  const now = new Date();
  return now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function GraphSkeleton() {
  return (
    <div className="dev-graph dev-graph--loading" aria-busy="true" aria-label="Syncing graph">
      <div className="dev-graph__skeleton-lines" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="dev-graph__skeleton-copy">
        <RefreshIcon size={16} className="dev-spin" />
        Syncing graph snapshot
      </div>
    </div>
  );
}

export function ConsolePreview() {
  const [view, setView] = useState<View>("graph");
  const [selected, setSelected] = useState("root");
  const [query, setQuery] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [signedIn, setSignedIn] = useState(false);
  const [selectedAction, setSelectedAction] =
    useState<ActionName>("get_site_info");
  const [actionResult, setActionResult] = useState<{
    status: number;
    body: string;
    kind: "ok" | "denied" | "error";
  } | null>(null);
  const [compat, setCompat] = useState({
    llms: true,
    robots: true,
    sitemap: true,
  });
  const online = useOnlineStatus();
  const idRef = useRef(100);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (syncRef.current) clearTimeout(syncRef.current);
    };
  }, []);

  const selectedNode = DEMO_GRAPH.nodes.find((node) => node.id === selected)!;
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_GRAPH.nodes;
    return DEMO_GRAPH.nodes.filter(
      (node) =>
        node.label.toLowerCase().includes(q) ||
        node.meta.toLowerCase().includes(q) ||
        node.type.toLowerCase().includes(q),
    );
  }, [query]);
  const matchingIds = new Set(matching.map((node) => node.id));
  const connectedEdges = DEMO_GRAPH.edges.filter(
    (edge) => edge.from === selected || edge.to === selected,
  );
  const active = ACTIONS.find((action) => action.name === selectedAction)!;

  const pushLog = (
    source: LogEntry["source"],
    tool: string,
    args: string,
    result: string,
    state: LogState = "ok",
  ) => {
    idRef.current += 1;
    const entry: LogEntry = {
      id: idRef.current,
      source,
      tool,
      args,
      result,
      state,
      time: clock(),
    };
    setLogs((current) => [entry, ...current].slice(0, 6));
  };

  const runTool = (tool: string) => {
    const outcome = TOOL_RESULTS[tool];
    if (!outcome) return;
    setView("graph");
    setQuery("");
    setSelected(outcome.node);
    const source = tool === "graph_path" ? "Cursor" : "Claude";
    pushLog(source, tool, MCP_TOOLS.find((item) => item.name === tool)?.args ?? "{}", outcome.result);
  };

  const sync = () => {
    if (syncing || !online) return;
    setSyncing(true);
    if (syncRef.current) clearTimeout(syncRef.current);
    syncRef.current = setTimeout(() => {
      setSyncing(false);
      pushLog("Cursor", "graph_sync", "{ }", "v2, 1,195 nodes synced");
    }, 900);
  };

  const runAction = (name: ActionName) => {
    setSelectedAction(name);
    if (!online) return;
    setActionResult(null);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (name === "checkout" && !signedIn) {
        setActionResult({
          status: 401,
          body: '{ "allowed": false, "reason": "Sign in first" }',
          kind: "denied",
        });
        pushLog(
          "Claude",
          `action:${name}`,
          '{ "sku": "NEO-01", "qty": 1 }',
          "401 denied by authorize()",
          "denied",
        );
        return;
      }
      const action = ACTIONS.find((item) => item.name === name)!;
      setActionResult({ status: 200, body: action.result, kind: "ok" });
      pushLog("Claude", `action:${name}`, action.input, "200 OK");
    }, 520);
  };

  const compatLines = [
    compat.llms ? "llms.txt        served" : null,
    compat.robots ? "robots.txt      served" : null,
    compat.sitemap ? "sitemap.xml     served" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="dev-console" role="region" aria-labelledby="console-title">
      <h2 id="console-title" className="dev-sr-only">
        Grapheway console preview
      </h2>
      <div className="dev-console__chrome">
        <span className="dev-window__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="dev-console__path">
          grapheway <span>/</span> console
        </span>
        <span className="dev-console__sample">
          <span className="dev-dot dev-dot--accent" aria-hidden="true" />
          sample graph
        </span>
        <div className="dev-console__chrome-actions">
          <span
            className={`dev-status ${online ? "dev-status--live" : "dev-status--offline"}`}
          >
            <i aria-hidden="true" />
            {online ? "online" : "offline"}
          </span>
          <button
            type="button"
            className="dev-console__sync"
            onClick={sync}
            disabled={syncing || !online}
            aria-busy={syncing}
          >
            <RefreshIcon size={13} className={syncing ? "dev-spin" : undefined} />
            {syncing ? "Syncing" : "Re-sync"}
          </button>
        </div>
      </div>

      <div className="dev-kpi" aria-label="Graph metrics">
        {CONSOLE_KPI.map((item) => (
          <div className="dev-kpi__item" key={item.label}>
            <span className="dev-kpi__label">{item.label}</span>
            <strong className="dev-kpi__value">{item.value}</strong>
            <span className="dev-kpi__note">{item.note}</span>
          </div>
        ))}
      </div>

      {!online && (
        <div className="dev-offline" role="status">
          <WifiOffIcon size={15} />
          <span>
            You are offline. The inspector is showing its last cached snapshot and
            actions are paused.
          </span>
          <button type="button" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}

      <div className="dev-console__body">
        <nav className="dev-console__side" aria-label="Console sections">
          <span className="dev-console__side-label">Inspector</span>
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dev-console__nav ${view === item.id ? "is-active" : ""}`}
              onClick={() => setView(item.id)}
              aria-current={view === item.id ? "page" : undefined}
            >
              <span className="dev-console__nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              <span className="dev-console__nav-meta">{item.meta}</span>
            </button>
          ))}
          <div className="dev-console__side-foot">
            <span className="dev-dot dev-dot--accent" aria-hidden="true" />
            <span>live surface</span>
          </div>
        </nav>

        <div className="dev-console__main">
          {view === "graph" && (
            <div className="dev-panel">
              <div className="dev-panel__head">
                <div>
                  <h3 className="dev-panel__title">Graph explorer</h3>
                  <p className="dev-panel__sub">
                    {query
                      ? `${matching.length} matching nodes`
                      : "Curated view of a real probe of expressjs.com"}
                  </p>
                </div>
                <label className="dev-field">
                  <SearchIcon size={14} />
                  <span className="dev-sr-only">Search the graph</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search nodes"
                  />
                  {query && (
                    <button
                      type="button"
                      className="dev-field__clear"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </label>
              </div>

              <div className="dev-toolbar" aria-label="Graph tools">
                {MCP_TOOLS.map((tool) => (
                  <button
                    key={tool.name}
                    type="button"
                    className="dev-toolchip"
                    onClick={() => runTool(tool.name)}
                    title={tool.description}
                  >
                    <PlayIcon size={11} />
                    {tool.name}
                  </button>
                ))}
              </div>

              {syncing ? (
                <GraphSkeleton />
              ) : matching.length === 0 ? (
                <div className="dev-empty dev-graph-empty">
                  <SearchIcon size={22} />
                  <strong>No nodes match “{query}”</strong>
                  <p>
                    Try “middleware”, “routing” or “api”. The graph is typed, not
                    full-text HTML.
                  </p>
                  <button type="button" onClick={() => setQuery("")}>
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="dev-graph" aria-label="Interactive graph view">
                  <svg
                    className="dev-graph__edges"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {DEMO_GRAPH.edges.map((edge) => {
                      const from = DEMO_GRAPH.nodes.find((n) => n.id === edge.from)!;
                      const to = DEMO_GRAPH.nodes.find((n) => n.id === edge.to)!;
                      const isActive = edge.from === selected || edge.to === selected;
                      const dim =
                        (query && (!matchingIds.has(edge.from) || !matchingIds.has(edge.to))) ||
                        (query && matching.length === 0);
                      return (
                        <line
                          key={`${edge.from}-${edge.to}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={`dev-edge ${isActive ? "is-active" : ""} ${
                            edge.confidence === "inferred" ? "is-inferred" : ""
                          } ${dim ? "is-dim" : ""}`}
                          vectorEffect="non-scaling-stroke"
                        />
                      );
                    })}
                  </svg>

                  <div className="dev-graph__nodes">
                    {DEMO_GRAPH.nodes.map((node) => {
                      const isSelected = selected === node.id;
                      const isMatch = matchingIds.has(node.id);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`dev-gnode dev-gnode--${node.type} ${
                            isSelected ? "is-selected" : ""
                          } ${!isMatch ? "is-dim" : ""}`}
                          style={{ left: `${node.x}%`, top: `${node.y}%` }}
                          onClick={() => setSelected(node.id)}
                          aria-pressed={isSelected}
                          aria-label={`${node.label}, ${node.type} node, ${node.meta}`}
                        >
                          <span className="dev-gnode__dot" aria-hidden="true" />
                          <span className="dev-gnode__label">{node.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="dev-graph__legend" aria-hidden="true">
                    <span>
                      <i className="dev-legend-page" />
                      page
                    </span>
                    <span>
                      <i className="dev-legend-section" />
                      section
                    </span>
                    <span>
                      <i className="dev-legend-entity" />
                      entity
                    </span>
                    <span>
                      <i className="dev-legend-edge" />
                      inferred edge
                    </span>
                  </div>
                </div>
              )}

              <div className="dev-node-inspector">
                <div className="dev-node-inspector__top">
                  <span className={`dev-type dev-type--${selectedNode.type}`}>
                    {selectedNode.type}
                  </span>
                  <strong>{selectedNode.label}</strong>
                </div>
                <dl className="dev-node-inspector__meta">
                  <div>
                    <dt>source</dt>
                    <dd>
                      <code>{selectedNode.meta}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>edges</dt>
                    <dd>{connectedEdges.length} touching this node</dd>
                  </div>
                  <div>
                    <dt>confidence</dt>
                    <dd>
                      {connectedEdges.filter((edge) => edge.confidence === "extracted").length}{" "}
                      extracted,{" "}
                      {connectedEdges.filter((edge) => edge.confidence === "inferred").length}{" "}
                      inferred
                    </dd>
                  </div>
                </dl>
                <div className="dev-node-inspector__actions">
                  <button type="button" onClick={() => runTool("graph_node")}>
                    <PlayIcon size={11} />
                    graph_node
                  </button>
                  <button type="button" onClick={() => runTool("graph_neighbors")}>
                    <PlayIcon size={11} />
                    graph_neighbors
                  </button>
                  <DevCopy
                    value={selectedNode.id}
                    label="Copy id"
                    iconOnly
                    ariaLabel={`Copy node id ${selectedNode.id}`}
                    className="dev-copy--quiet"
                  />
                </div>
              </div>
            </div>
          )}

          {view === "discovery" && (
            <div className="dev-panel">
              <div className="dev-panel__head">
                <div>
                  <h3 className="dev-panel__title">Discovery card</h3>
                  <p className="dev-panel__sub">
                    An agent asks once, then knows where everything is.
                  </p>
                </div>
                <span className="dev-code-pill">GET</span>
              </div>
              <div className="dev-codeblock">
                <div className="dev-codeblock__bar">
                  <span>/.well-known/agent</span>
                  <DevCopy
                    value={`${SITE.site}.well-known/agent`}
                    label="Copy URL"
                    iconOnly
                    ariaLabel="Copy the discovery URL"
                    className="dev-copy--quiet"
                  />
                </div>
                <pre tabIndex={0}>
                  <code>{`{
  "protocol": "grapheway",
  "version": "${SITE.version.replace(/^v/, "")}",
  "name": "Express.js",
  "url": "https://expressjs.com",
  "tagline": "Node.js web application framework",
  "capabilities": ["graph", "search", "mcp"],
  "endpoints": {
    "graph": "/graph/v1",
    "manifest": "/agent",
    "actions": "/agent/actions",
    "mcp": "/mcp"
  },
  "auth": "open",
  "poweredBy": {
    "name": "grapheway",
    "url": "https://github.com/6yte96/grapheway"
  }
}`}</code>
                </pre>
              </div>
              <div className="dev-bullets">
                <span>
                  <CheckIcon size={13} /> A2A-style card
                </span>
                <span>
                  <CheckIcon size={13} /> No account or key
                </span>
                <span>
                  <CheckIcon size={13} /> CORS open by default
                </span>
              </div>
            </div>
          )}

          {view === "mcp" && (
            <div className="dev-panel">
              <div className="dev-panel__head">
                <div>
                  <h3 className="dev-panel__title">MCP surface</h3>
                  <p className="dev-panel__sub">
                    The same graph, as native tools and markdown resources.
                  </p>
                </div>
                <span className="dev-code-pill">POST /mcp</span>
              </div>
              <div className="dev-tool-list">
                {MCP_TOOLS.map((tool) => (
                  <div className="dev-tool-row" key={tool.name}>
                    <div>
                      <code>{tool.name}</code>
                      <p>{tool.description}</p>
                    </div>
                    <button type="button" onClick={() => runTool(tool.name)}>
                      <PlayIcon size={11} />
                      Call
                    </button>
                  </div>
                ))}
              </div>
              <div className="dev-mcp-foot">
                <div>
                  <span className="dev-label">Resources</span>
                  <p>
                    <FileTextIcon size={13} /> node content as markdown
                  </p>
                </div>
                <div>
                  <span className="dev-label">Transport</span>
                  <p>streamable HTTP, or stdio with <code>npx grapheway mcp</code></p>
                </div>
                <DevCopy
                  value={JSON.stringify(
                    {
                      mcpServers: {
                        grapheway: {
                          url: `${SITE.site.replace(/\/$/, "")}/mcp`,
                        },
                      },
                    },
                    null,
                    2,
                  )}
                  label="Copy client config"
                  copiedLabel="Config copied"
                  ariaLabel="Copy client config"
                  className="dev-btn dev-btn--ghost dev-btn--sm"
                />
              </div>
            </div>
          )}

          {view === "actions" && (
            <div className="dev-panel">
              <div className="dev-panel__head">
                <div>
                  <h3 className="dev-panel__title">Actions</h3>
                  <p className="dev-panel__sub">
                    One handler, two protocols, and a gate you control.
                  </p>
                </div>
                <button
                  type="button"
                  className={`dev-switch ${signedIn ? "is-on" : ""}`}
                  onClick={() => setSignedIn((value) => !value)}
                  aria-pressed={signedIn}
                >
                  <span className="dev-switch__track" aria-hidden="true">
                    <i />
                  </span>
                  {signedIn ? "Signed in" : "Signed out"}
                </button>
              </div>

              <div className="dev-action-list">
                {ACTIONS.map((action) => (
                  <div
                    key={action.name}
                    className={`dev-action-row ${
                      selectedAction === action.name ? "is-active" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="dev-action-row__select"
                      onClick={() => {
                        setSelectedAction(action.name);
                        setActionResult(null);
                      }}
                    >
                      <span className="dev-action-row__name">
                        <code>{action.name}</code>
                        <span className={`dev-kind dev-kind--${action.kind}`}>
                          {action.kind}
                        </span>
                      </span>
                      <span className="dev-action-row__desc">{action.description}</span>
                    </button>
                    <button
                      type="button"
                      className="dev-action-row__run"
                      onClick={() => runAction(action.name)}
                      disabled={!online}
                    >
                      <PlayIcon size={11} />
                      Run
                    </button>
                  </div>
                ))}
              </div>

              <div className="dev-result" aria-live="polite">
                <div className="dev-result__bar">
                  <span className="dev-label">Request</span>
                  <code>{active.name}({active.input})</code>
                </div>
                {actionResult === null ? (
                  <p className="dev-result__idle">
                    Select an action and run it. <code>checkout</code> stays locked
                    until you flip the authorize switch.
                  </p>
                ) : actionResult.kind === "denied" ? (
                  <div className="dev-result__body dev-result__body--denied">
                    <span className="dev-http dev-http--denied">
                      <LockIcon size={12} /> 401
                    </span>
                    <pre tabIndex={0}>
                      <code>{actionResult.body}</code>
                    </pre>
                    <p>
                      Denied by <code>authorize()</code>, not by a hidden vendor
                      rule.
                    </p>
                  </div>
                ) : (
                  <div className="dev-result__body">
                    <span className="dev-http">200</span>
                    <pre tabIndex={0}>
                      <code>{actionResult.body}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {view === "compat" && (
            <div className="dev-panel">
              <div className="dev-panel__head">
                <div>
                  <h3 className="dev-panel__title">Compat module</h3>
                  <p className="dev-panel__sub">
                    Legacy files, decoupled from the core. On only when you want
                    them.
                  </p>
                </div>
                <span className="dev-code-pill">grapheway/compat</span>
              </div>

              <div className="dev-compat-list">
                {(
                  [
                    ["llms", "llms.txt", "A plain text map for tools that still read static files."],
                    ["robots", "robots.txt", "Your AI policy, stated in the file crawlers already check."],
                    ["sitemap", "sitemap.xml", "The same URLs, generated from the same config."],
                  ] as const
                ).map(([key, name, description]) => (
                  <div className="dev-compat-row" key={key}>
                    <div>
                      <code>{name}</code>
                      <p>{description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={compat[key]}
                      aria-label={`Toggle ${name}`}
                      className={`dev-switch ${compat[key] ? "is-on" : ""}`}
                      onClick={() =>
                        setCompat((current) => ({ ...current, [key]: !current[key] }))
                      }
                    >
                      <span className="dev-switch__track" aria-hidden="true">
                        <i />
                      </span>
                      {compat[key] ? "On" : "Off"}
                    </button>
                  </div>
                ))}
              </div>

              {compatLines.length === 0 ? (
                <div className="dev-empty dev-compat-empty">
                  <LayersIcon size={22} />
                  <strong>No legacy files enabled</strong>
                  <p>
                    The core surface does not need them. Turn one on to see the
                    generated path.
                  </p>
                </div>
              ) : (
                <div className="dev-terminal dev-terminal--small">
                  <div className="dev-terminal__bar">
                    <span>generated compat surface</span>
                    <span className="dev-status dev-status--live">
                      <i aria-hidden="true" /> ready
                    </span>
                  </div>
                  <pre tabIndex={0}>
                    <code>{compatLines.join("\n")}</code>
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="dev-logs" aria-label="Agent request log">
          <div className="dev-logs__head">
            <span className="dev-logs__title">
              <ClockIcon size={13} />
              Agent requests
            </span>
            <span className="dev-logs__live">
              <i aria-hidden="true" /> demo trace
            </span>
          </div>

          {logs.length === 0 ? (
            <div className="dev-empty dev-logs__empty">
              <SparkIcon size={20} />
              <strong>No agent calls yet</strong>
              <p>Run a graph tool or an action to append a request.</p>
              <button type="button" onClick={() => setLogs(INITIAL_LOGS)}>
                Replay sample
              </button>
            </div>
          ) : (
            <ol className="dev-logs__list" aria-live="polite">
              {logs.map((entry) => (
                <li key={entry.id} className={`dev-log dev-log--${entry.state}`}>
                  <div className="dev-log__top">
                    <span className="dev-log__source">
                      {entry.source === "Claude" ? (
                        <SparkIcon size={12} />
                      ) : (
                        <CursorIcon size={12} />
                      )}
                      {entry.source}
                    </span>
                    <span className="dev-log__time">{entry.time}</span>
                  </div>
                  <code className="dev-log__tool">{entry.tool}</code>
                  <code className="dev-log__args">{entry.args}</code>
                  <span className="dev-log__result">
                    {entry.state === "denied" ? (
                      <LockIcon size={11} />
                    ) : entry.state === "error" ? (
                      <AlertIcon size={11} />
                    ) : (
                      <CheckIcon size={11} />
                    )}
                    {entry.result}
                  </span>
                </li>
              ))}
            </ol>
          )}

          <div className="dev-logs__foot">
            <button
              type="button"
              onClick={() => setLogs([])}
              disabled={logs.length === 0}
            >
              Clear
            </button>
            <span>Claude + Cursor, one graph</span>
          </div>
        </aside>
      </div>

      <div className="dev-console__foot">
        <span>
          <span className="dev-dot dev-dot--accent" aria-hidden="true" />
          Graph counts from a real <code>grapheway probe</code> of expressjs.com,
          50 pages.
        </span>
        <a href="/docs/" className="dev-textlink">
          Open the protocol docs
          <ChevronDown size={13} />
        </a>
      </div>
    </div>
  );
}
