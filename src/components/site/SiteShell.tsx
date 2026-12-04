import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function SiteShell({
  children,
  className = "gw-page gw-subpage",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <>
      <SiteHeader home={false} />
      <div className={className}>
        <main id="main">{children}</main>
      </div>
      <SiteFooter home={false} />
    </>
  );
}
