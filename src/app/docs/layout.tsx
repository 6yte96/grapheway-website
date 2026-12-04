import "./docs.css";
import { SiteShell } from "@/components/site/SiteShell";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteShell className="gw-page gw-docs-page">{children}</SiteShell>
  );
}
