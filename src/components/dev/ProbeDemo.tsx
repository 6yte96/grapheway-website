"use client";

import { useEffect, useRef, useState } from "react";
import { PROBE_SAMPLE, SITE } from "./data";
import { DevCopy } from "./DevCopy";
import {
  AlertIcon,
  ArrowRight,
  CheckIcon,
  DownloadIcon,
  ExternalIcon,
  PlayIcon,
  RefreshIcon,
  ServerIcon,
  TerminalIcon,
} from "./icons";
import { useOnlineStatus } from "./useOnlineStatus";

type Status = "idle" | "running" | "success" | "error";
type ProbeMode = "serve" | "export";

const PRESETS = [
  "https://expressjs.com",
  "https://hono.dev",
  "https://nodejs.org/en/learn",
];

const COMMON_LINES = [
  { step: 0, text: "◐ probing target", tone: "dim" },
  { step: 1, text: "✓ robots.txt       allowed", tone: "ok" },
  { step: 1, text: "✓ fetch            same-origin only", tone: "ok" },
  { step: 2, text: `✓ pages            ${PROBE_SAMPLE.pages}`, tone: "ok" },
  { step: 2, text: `✓ headings         ${PROBE_SAMPLE.headings.toLocaleString("en-US")}`, tone: "ok" },
  {
    step: 3,
    text: `✓ edges            ${PROBE_SAMPLE.edges.toLocaleString("en-US")} (${PROBE_SAMPLE.extracted.toLocaleString("en-US")} extracted, ${PROBE_SAMPLE.inferred.toLocaleString("en-US")} inferred)`,
    tone: "ok",
  },
  { step: 3, text: `✓ nodes            ${PROBE_SAMPLE.nodes.toLocaleString("en-US")}`, tone: "ok" },
  { step: 3, text: "✓ OpenAPI          checked", tone: "ok" },
] as const;

const SERVE_LINES = [
  { step: 4, text: "", tone: "plain" },
  { step: 4, text: "Serving Express.js as an agent surface:", tone: "plain" },
  { step: 4, text: "  discovery   http://localhost:4321/.well-known/agent", tone: "link" },
  { step: 4, text: "  graph       http://localhost:4321/graph/v1", tone: "link" },
  { step: 4, text: "  events      http://localhost:4321/graph/v1/events", tone: "link" },
  { step: 4, text: "  MCP         http://localhost:4321/mcp", tone: "link" },
] as const;

const EXPORT_LINES = [
  { step: 4, text: "", tone: "plain" },
  { step: 4, text: "Writing the graph to ./graph", tone: "plain" },
  { step: 4, text: "✓ export           ./graph/graph.json", tone: "ok" },
  { step: 4, text: "✓ export           ./graph/config.json", tone: "ok" },
  { step: 4, text: "  snapshot         source URL and capture time attached", tone: "link" },
  { step: 4, text: "  next             npx grapheway gateway --graph ./graph/graph.json", tone: "link" },
] as const;

const MCP_CONFIG = JSON.stringify(
  {
    mcpServers: {
      grapheway: {
        command: "npx",
        args: ["-y", "grapheway", "mcp", "--probe", "https://expressjs.com"],
      },
    },
  },
  null,
  2,
);

function sampleGraph() {
  return {
    meta: {
      sourceUrl: PROBE_SAMPLE.url,
      capturedAt: "2026-12-04T12:01:00.000Z",
      snapshot: true,
      generator: "grapheway probe",
    },
    config: {
      name: PROBE_SAMPLE.name,
      url: PROBE_SAMPLE.url,
      capabilities: ["graph", "search"],
    },
    graph: {
      nodes: [
        { id: PROBE_SAMPLE.url, type: "page", label: "Express.js" },
        { id: `${PROBE_SAMPLE.url}/en/guide/routing`, type: "page", label: "Routing" },
        {
          id: `${PROBE_SAMPLE.url}/en/guide/writing-middleware`,
          type: "page",
          label: "Writing middleware",
        },
      ],
      edges: [
        {
          from: PROBE_SAMPLE.url,
          to: `${PROBE_SAMPLE.url}/en/guide/routing`,
          type: "links_to",
          provenance: "link",
          confidence: "extracted",
        },
        {
          from: `${PROBE_SAMPLE.url}/en/guide/routing`,
          to: `${PROBE_SAMPLE.url}/en/guide/writing-middleware`,
          type: "links_to",
          provenance: "link",
          confidence: "inferred",
        },
      ],
    },
  };
}

export function ProbeDemo() {
  const [url, setUrl] = useState(PRESETS[0]);
  const [status, setStatus] = useState<Status>("idle");
  const [step, setStep] = useState(-1);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<ProbeMode>("serve");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const online = useOnlineStatus();
  const timersRef = timers;

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [timersRef]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const run = () => {
    clearTimers();
    setError("");
    let parsed: URL;
    try {
      parsed = new URL(url.trim());
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      setStatus("error");
      setError("probe: expected a public http(s) URL, for example https://expressjs.com");
      return;
    }

    if (!online) {
      setStatus("error");
      setError(
        "probe: no network connection. The sample output below is from a previous run.",
      );
      return;
    }

    setStatus("running");
    setStep(0);
    const marks = [650, 1150, 1650, 2250];
    marks.forEach((delay, index) => {
      const timer = setTimeout(() => {
        setStep(index + 1);
        if (index === marks.length - 1) setStatus("success");
      }, delay);
      timersRef.current.push(timer);
    });
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(sampleGraph(), null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "grapheway-express-graph.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const command = `npx grapheway probe ${url} --max-pages 50${mode === "export" ? " --no-serve --out ./graph" : ""}`;
  const lines = [...COMMON_LINES, ...(mode === "serve" ? SERVE_LINES : EXPORT_LINES)];
  const isSample = url.trim().replace(/\/$/, "") !== PROBE_SAMPLE.url;
  const displayLines =
    status === "success"
      ? lines
      : status === "running"
        ? lines.filter((line) => line.step <= step)
        : lines.filter((line) => line.step === 0);

  return (
    <section className="dev-section dev-section--ruled" id="probe" aria-labelledby="probe-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">03</span> / agent probe
            </p>
            <h2 className="dev-h2" id="probe-title">
              Any legacy site.{" "}
              <br />
              No involvement.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            Not every site will install a package, and it should not have to. Point
            probe at any public docs or API site. It crawls same-origin, respects
            robots.txt, extracts the structure, then serves the same agent surface
            or exports the graph.
          </p>
        </div>

        <div className="dev-probe">
          <div className="dev-probe__controls">
            <div className="dev-probe__field">
              <label htmlFor="probe-url">Target URL</label>
              <div className="dev-probe__input-row">
                <input
                  id="probe-url"
                  type="url"
                  value={url}
                  onChange={(event) => {
                    clearTimers();
                    setUrl(event.target.value);
                    setStatus("idle");
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") run();
                  }}
                  spellCheck={false}
                  autoComplete="off"
                  aria-describedby="probe-help"
                />
                <button
                  type="button"
                  className="dev-btn dev-btn--accent"
                  onClick={run}
                  disabled={status === "running"}
                >
                  {status === "running" ? (
                    <RefreshIcon size={14} className="dev-spin" />
                  ) : (
                    <PlayIcon size={13} />
                  )}
                  {status === "running" ? "Probing" : "Run probe"}
                </button>
              </div>
              <p id="probe-help" className="dev-probe__help">
                Simulated terminal. Counts below are from a real run against
                expressjs.com on 2026-12-04. Run the command locally for your own
                site.
              </p>
            </div>

            <div className="dev-probe__presets" aria-label="Example targets">
              <span className="dev-label">Try</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={url === preset ? "is-active" : ""}
                  onClick={() => {
                    clearTimers();
                    setUrl(preset);
                    setStatus("idle");
                    setError("");
                  }}
                >
                  {preset.replace("https://", "")}
                </button>
              ))}
            </div>

            <div className="dev-probe__command">
              <span aria-hidden="true">$</span>
              <code>{command}</code>
              <DevCopy
                value={command}
                label="Copy"
                iconOnly
                ariaLabel="Copy the probe command"
                className="dev-copy--quiet"
              />
            </div>

            <div className="dev-segment dev-probe__mode" role="group" aria-label="Probe output mode">
              <button
                type="button"
                className={mode === "serve" ? "is-active" : ""}
                onClick={() => {
                  clearTimers();
                  setMode("serve");
                  setStatus("idle");
                  setError("");
                }}
                aria-pressed={mode === "serve"}
              >
                Serve locally
              </button>
              <button
                type="button"
                className={mode === "export" ? "is-active" : ""}
                onClick={() => {
                  clearTimers();
                  setMode("export");
                  setStatus("idle");
                  setError("");
                }}
                aria-pressed={mode === "export"}
              >
                Export JSON
              </button>
            </div>

            <ul className="dev-probe__facts">
              <li>
                <CheckIcon size={13} /> robots.txt respected
              </li>
              <li>
                <CheckIcon size={13} /> same-origin fetches only
              </li>
              <li>
                <CheckIcon size={13} /> OpenAPI detected when present
              </li>
              <li>
                <CheckIcon size={13} /> snapshot source and time attached
              </li>
            </ul>

            <div className="dev-probe__flow" aria-label="Probe flow">
              <span className="dev-probe__flow-node">
                <GlobeGlyph />
                legacy site
              </span>
              <ArrowRight size={14} />
              <span className="dev-probe__flow-node">
                <TerminalIcon size={14} />
                graph
              </span>
              <ArrowRight size={14} />
              <span className="dev-probe__flow-node dev-probe__flow-node--accent">
                <ServerIcon size={14} />
                MCP
              </span>
            </div>
          </div>

          <div className="dev-terminal" aria-live="polite">
            <div className="dev-terminal__bar">
              <span className="dev-window__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="dev-terminal__file">probe / {mode === "serve" ? "serve" : "export"}</span>
              <span
                className={`dev-status ${
                  status === "error"
                    ? "dev-status--error"
                    : status === "success"
                      ? "dev-status--live"
                      : "dev-status--idle"
                }`}
              >
                <i aria-hidden="true" />
                {status === "running"
                  ? "running"
                  : status === "success"
                    ? "done"
                    : status === "error"
                      ? "error"
                      : "idle"}
              </span>
            </div>

            <div className="dev-terminal__body">
              <p className="dev-terminal__cmd">
                <span aria-hidden="true">$</span> {command}
              </p>

              {status === "error" ? (
                <div className="dev-terminal__error">
                  <AlertIcon size={14} />
                  <code>{error}</code>
                </div>
              ) : status === "idle" ? (
                <div className="dev-terminal__idle">
                  <p>Ready. Press Run probe to watch the converter build a graph.</p>
                  <p className="dev-terminal__dim">
                    No site changes. No API key. No crawl fees.
                  </p>
                </div>
              ) : (
                <pre tabIndex={0} className="dev-terminal__out">
                  <code>
                    {displayLines.map((line, index) => (
                      <span
                        key={`${line.text}-${index}`}
                        className={`dev-terminal__line dev-terminal__line--${line.tone}`}
                      >
                        {line.text || "\u00a0"}
                        {status === "running" && index === displayLines.length - 1 ? (
                          <i className="dev-caret" aria-hidden="true" />
                        ) : null}
                      </span>
                    ))}
                  </code>
                </pre>
              )}

              {status === "success" && (
                <div className="dev-terminal__success">
                  <span>
                    <CheckIcon size={12} />
                    graph ready
                  </span>
                  <span>
                    <CheckIcon size={12} />
                    {mode === "serve" ? "MCP ready" : "JSON export ready"}
                  </span>
                  <span>
                    <CheckIcon size={12} />
                    provenance attached
                  </span>
                </div>
              )}
            </div>

            <div className="dev-terminal__foot">
              <DevCopy
                value={MCP_CONFIG}
                label="Copy MCP config"
                ariaLabel="Copy MCP config"
                className="dev-copy--quiet"
              />
              <button type="button" onClick={download} className="dev-textbtn">
                <DownloadIcon size={13} />
                Download sample graph.json
              </button>
              <a
                href={SITE.externalDocs}
                target="_blank"
                rel="noreferrer"
                className="dev-textlink"
              >
                Probe docs
                <ExternalIcon size={12} />
              </a>
            </div>
          </div>
        </div>

        {isSample && status === "success" && (
          <p className="dev-sample-note">
            Demo output uses the cached expressjs.com run. Your own probe prints
            its own page, heading and edge counts.
          </p>
        )}
      </div>
    </section>
  );
}

function GlobeGlyph() {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}
