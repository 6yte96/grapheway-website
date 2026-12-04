"use client";

import { useRef } from "react";

/**
 * Shared arrow-key behaviour for a tablist. Returns a handler for the tab
 * buttons; focus moves with the selection, as the WAI-ARIA pattern expects.
 */
export function useTabKeys<T extends string>(
  values: readonly T[],
  active: T,
  onChange: (next: T) => void,
) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = values.indexOf(active);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % values.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + values.length) % values.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = values.length - 1;
    else return;
    event.preventDefault();
    const value = values[next];
    onChange(value);
    refs.current[value]?.focus();
  };

  const register = (value: T) => (node: HTMLButtonElement | null) => {
    refs.current[value] = node;
  };

  return { onKeyDown, register };
}
