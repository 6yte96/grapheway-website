"use client";

import { useState } from "react";
import { QUICKSTART } from "./data";
import { DevCopy } from "./DevCopy";
import { ExternalIcon, TerminalIcon } from "./icons";
import { useTabKeys } from "./useTabKeys";

type TabId = "owner" | "agent";
const TABS: readonly TabId[] = ["owner", "agent"];

export function Quickstart() {
  const [tab, setTab] = useState<TabId>("owner");
  const { onKeyDown, register } = useTabKeys(TABS, tab, setTab);
  const data = QUICKSTART[tab];

  return (
    <div className="dev-quickstart" id="quickstart">
      <div className="dev-quickstart__head">
        <div className="dev-quickstart__tabs" role="tablist" aria-label="Quickstart path">
          {TABS.map((id) => (
            <button
              key={id}
              ref={register(id)}
              type="button"
              role="tab"
              id={`quickstart-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`quickstart-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={onKeyDown}
              className="dev-quickstart__tab"
            >
              {QUICKSTART[id].label}
            </button>
          ))}
        </div>
        <span className="dev-quickstart__hint">
          <TerminalIcon size={13} />
          copy, paste, run
        </span>
      </div>

      <div
        className="dev-quickstart__panel"
        role="tabpanel"
        id={`quickstart-panel-${tab}`}
        aria-labelledby={`quickstart-tab-${tab}`}
        tabIndex={0}
      >
        <div className="dev-quickstart__command">
          <span className="dev-quickstart__prompt" aria-hidden="true">
            $
          </span>
          <code>{data.command}</code>
          <DevCopy
            value={data.command}
            label="Copy"
            ariaLabel={`Copy the ${data.label.toLowerCase()} command`}
            className="dev-copy--solid"
          />
        </div>
        <p className="dev-quickstart__note">{data.note}</p>
        <noscript>
          <p className="dev-quickstart__noscript">
            JavaScript is off. Select the command and copy it manually.
          </p>
        </noscript>
        <div className="dev-quickstart__secondary">
          <span className="dev-quickstart__secondary-label">Or</span>
          <code>{data.secondary}</code>
          <DevCopy
            value={data.secondary}
            label="Copy"
            iconOnly
            ariaLabel={`Copy: ${data.secondary}`}
            className="dev-copy--quiet"
          />
          <span className="dev-quickstart__secondary-note">
            {data.secondaryNote}
          </span>
        </div>
      </div>

      <div className="dev-quickstart__foot">
        <a href="/docs/" className="dev-textlink">
          Explore the docs
          <ExternalIcon size={13} />
        </a>
        <span>Runs on Node 20+, Bun, Deno, browsers and edge runtimes.</span>
      </div>
    </div>
  );
}
