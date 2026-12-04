"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

type CopyState = "idle" | "copied" | "error";

function legacyCopy(value: string): boolean {
  if (typeof document === "undefined") return false;
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "0";
  field.style.opacity = "0";
  field.style.pointerEvents = "none";
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, value.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(field);
  return ok;
}

export function DevCopy({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  ariaLabel,
  className = "",
  iconOnly = false,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const settle = (next: CopyState) => {
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        settle("copied");
        return;
      }
      settle(legacyCopy(value) ? "copied" : "error");
    } catch {
      settle(legacyCopy(value) ? "copied" : "error");
    }
  };

  const visible =
    state === "copied" ? copiedLabel : state === "error" ? "Copy failed" : label;

  return (
    <button
      type="button"
      className={`dev-copy ${iconOnly ? "dev-copy--icon" : ""} ${className}`.trim()}
      onClick={copy}
      data-state={state}
      aria-label={ariaLabel ?? label}
      title={ariaLabel ?? label}
    >
      <span aria-hidden="true">
        {state === "copied" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      </span>
      {!iconOnly && <span>{visible}</span>}
      <span className="dev-sr-only" role="status" aria-live="polite">
        {state === "copied"
          ? "Copied to clipboard."
          : state === "error"
            ? "Could not copy. Select the text and copy it manually."
            : ""}
      </span>
    </button>
  );
}
