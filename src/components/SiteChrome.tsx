"use client";

import { usePathname } from "next/navigation";
import { SiteShell } from "./site/SiteShell";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const selfShelled = pathname === "/" || pathname === "/docs" || pathname === "/docs/";

  if (selfShelled) return <>{children}</>;

  return <SiteShell>{children}</SiteShell>;
}
