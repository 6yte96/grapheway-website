"use client";

import { useState } from "react";
import { ACTIONS, type ActionName } from "./data";
import { DevCopy } from "./DevCopy";
import {
  BoltIcon,
  CheckIcon,
  CodeIcon,
  LayersIcon,
  LockIcon,
  ShieldIcon,
} from "./icons";

const SHOWCASE_ACTIONS: ActionName[] = ["check_status", "checkout", "query"];

function ActionInspector() {
  const [name, setName] = useState<ActionName>("check_status");
  const [protocol, setProtocol] = useState<"http" | "mcp">("http");
  const action = ACTIONS.find((item) => item.name === name)!;
  const denied = action.kind === "guarded";

  const httpRequest = `POST /agent/action
{
  "name": "${action.name}",
  "arguments": ${action.input}
}`;

  const httpResponse = denied
    ? `401 Unauthorized
{ "allowed": false, "reason": "Sign in first" }`
    : `200 OK
{
  "action": "${action.name}",
  "ok": true,
  "result": ${action.result}
}`;

  const mcpRequest = `tools/call
{
  "name": "${action.name}",
  "arguments": ${action.input}
}`;

  const mcpResponse = denied
    ? `{
  "content": [
    { "type": "text", "text": "Sign in first" }
  ],
  "isError": true
}`
    : `{
  "content": [
    { "type": "text", "text": ${JSON.stringify(action.result)} }
  ],
  "isError": false
}`;

  const copyValue = `${protocol === "http" ? httpRequest : mcpRequest}\n\n${
    protocol === "http" ? httpResponse : mcpResponse
  }`;

  return (
    <article className="dev-inspect dev-inspect--actions">
      <div className="dev-inspect__head">
        <span className="dev-inspect__icon">
          <BoltIcon size={17} />
        </span>
        <span className="dev-badge dev-badge--accent">HTTP + MCP</span>
      </div>
      <h3>One action. Two protocols.</h3>
      <p className="dev-inspect__lede">
        A basic action runs through the same handler over{" "}
        <code>POST /agent/action</code> and <code>tools/call</code>. Check status,
        checkout, query, or anything your site can already do.
      </p>

      <div className="dev-inspect__actions" role="group" aria-label="Choose an action">
        {SHOWCASE_ACTIONS.map((actionName) => (
          <button
            key={actionName}
            type="button"
            className={name === actionName ? "is-active" : ""}
            onClick={() => setName(actionName)}
            aria-pressed={name === actionName}
          >
            {actionName}
            {actionName === "checkout" ? (
              <LockIcon size={10} />
            ) : null}
          </button>
        ))}
      </div>

      <div className="dev-segment" role="group" aria-label="Choose a protocol">
        <button
          type="button"
          className={protocol === "http" ? "is-active" : ""}
          onClick={() => setProtocol("http")}
          aria-pressed={protocol === "http"}
        >
          HTTP
        </button>
        <button
          type="button"
          className={protocol === "mcp" ? "is-active" : ""}
          onClick={() => setProtocol("mcp")}
          aria-pressed={protocol === "mcp"}
        >
          MCP
        </button>
      </div>

      <div className="dev-inspect__code">
        <div className="dev-inspect__code-bar">
          <span>{protocol === "http" ? "http / action" : "mcp / tools.call"}</span>
          <DevCopy
            value={copyValue}
            label="Copy"
            iconOnly
            ariaLabel="Copy the action request and response"
            className="dev-copy--quiet"
          />
        </div>
        <pre tabIndex={0}>
          <code>{`${protocol === "http" ? httpRequest : mcpRequest}\n\n${
            protocol === "http" ? httpResponse : mcpResponse
          }`}</code>
        </pre>
      </div>

      <p className="dev-inspect__note">
        <LockIcon size={12} />
        <span>
          <code>checkout</code> is denied by <code>authorize()</code> until the
          site says otherwise. Denials return 401 or 403, never a silent success.
        </span>
      </p>
    </article>
  );
}

function CompatInspector() {
  const [mounted, setMounted] = useState(true);
  const files = ["llms.txt", "robots.txt", "sitemap.xml"];

  return (
    <article className="dev-inspect dev-inspect--compat">
      <div className="dev-inspect__head">
        <span className="dev-inspect__icon">
          <LayersIcon size={17} />
        </span>
        <span className="dev-badge">optional</span>
      </div>
      <h3>Compat, only if you want it.</h3>
      <p className="dev-inspect__lede">
        The core never depends on legacy files. Mount{" "}
        <code>grapheway/compat</code> when you still want the static paths that
        agents already probe.
      </p>

      <button
        type="button"
        role="switch"
        aria-checked={mounted}
        className={`dev-switch dev-switch--wide ${mounted ? "is-on" : ""}`}
        onClick={() => setMounted((value) => !value)}
      >
        <span className="dev-switch__track" aria-hidden="true">
          <i />
        </span>
        <span>
          <strong>grapheway/compat</strong>
          <small>{mounted ? "mounted" : "not mounted"}</small>
        </span>
      </button>

      <div className={`dev-file-stack ${mounted ? "is-on" : ""}`}>
        {files.map((file) => (
          <div key={file} className="dev-file-row">
            <span className="dev-file-row__name">
              <CodeIcon size={13} />
              {file}
            </span>
            <span className="dev-file-row__state">
              {mounted ? (
                <>
                  <CheckIcon size={11} /> served
                </>
              ) : (
                "core does not need it"
              )}
            </span>
          </div>
        ))}
      </div>

      <div className={`dev-compat-preview ${mounted ? "is-on" : ""}`}>
        <div className="dev-compat-preview__bar">
          <span>llms.txt</span>
          <span>{mounted ? "generated preview" : "not mounted"}</span>
        </div>
        <pre tabIndex={0}>
          <code>{mounted
            ? `# Acme Gadgets
> API-powered gadgets for everyone

## Getting Started
- [Install the SDK](/docs/install)
- [Quickstart](/docs/quickstart)`
            : `No legacy files mounted.
The graph, /agent and /mcp still work.`}</code>
        </pre>
      </div>

      <div className="dev-inspect__note">
        {mounted
          ? "Generated from the same config. No second source of truth."
          : "Off. The graph, /agent and /mcp surfaces still work."}
      </div>
    </article>
  );
}

function AuthorInspector() {
  const [override, setOverride] = useState(false);
  const code = override
    ? `createGrapheway(config, {
  authorize: async (action, args, ctx) => {
    if (action === "checkout") {
      return { allowed: false, status: 401, reason: "Sign in first" };
    }
    return true;
  },
  actions: {
    check_status: async ({ serial }) => queryDevice(serial),
  },
});`
    : `export const graphewayConfig = {
  sections: [/* your pages */],
  actions: [/* your actions */],
};`;

  return (
    <article className="dev-inspect dev-inspect--author">
      <div className="dev-inspect__head">
        <span className="dev-inspect__icon">
          <ShieldIcon size={17} />
        </span>
        <span className="dev-badge">author control</span>
      </div>
      <h3>Every node, edge and action is yours.</h3>
      <p className="dev-inspect__lede">
        Nothing is auto-derived behind your back. Declare the graph, then override
        any node, edge, page or action. The runtime serves exactly what you wrote.
      </p>

      <div className="dev-segment" role="group" aria-label="Show declared or overridden code">
        <button
          type="button"
          className={!override ? "is-active" : ""}
          onClick={() => setOverride(false)}
          aria-pressed={!override}
        >
          Declared
        </button>
        <button
          type="button"
          className={override ? "is-active" : ""}
          onClick={() => setOverride(true)}
          aria-pressed={override}
        >
          Override
        </button>
      </div>

      <div className="dev-inspect__code">
        <div className="dev-inspect__code-bar">
          <span>{override ? "runtime options" : "grapheway.config.ts"}</span>
          <DevCopy
            value={code}
            label="Copy"
            iconOnly
            ariaLabel="Copy the code"
            className="dev-copy--quiet"
          />
        </div>
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
      </div>

      <div className="dev-author-list">
        <span>
          <CheckIcon size={12} /> nodes
        </span>
        <span>
          <CheckIcon size={12} /> edges
        </span>
        <span>
          <CheckIcon size={12} /> actions
        </span>
        <span>
          <CheckIcon size={12} /> auth
        </span>
      </div>

      <p className="dev-inspect__note dev-inspect__note--ok">
        <CheckIcon size={12} />
        <span>No hidden ranking. No vendor rewrite. The config is the source.</span>
      </p>
    </article>
  );
}

export function ActionsShowcase() {
  return (
    <section className="dev-section dev-section--ruled" id="actions" aria-labelledby="actions-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">05</span> / actions & compat
            </p>
            <h2 className="dev-h2" id="actions-title">
              The site stays in charge.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            Agents get the same actions your product already supports, over two
            open protocols. You decide what is exposed, who can call it, and
            whether the legacy files exist at all.
          </p>
        </div>

        <div className="dev-inspect-grid">
          <ActionInspector />
          <CompatInspector />
          <AuthorInspector />
        </div>
      </div>
    </section>
  );
}
