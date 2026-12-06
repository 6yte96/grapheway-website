"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CloseIcon, GithubIcon, GraphMark, MenuIcon } from "@/components/dev/icons";
import { SITE } from "@/components/dev/data";

const NAV = [
  { label: "How it works", href: "#endpoints" },
  { label: "Use cases", href: "#use-cases" },
  { label: "Live graph", href: "#live-graph" },
  { label: "Docs", href: "/docs/" },
  { label: "Blog", href: "/blog/" },
  { label: "Release notes", href: "/releases/" },
] as const;

export function SiteHeader({ home = true }: { home?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(
        drawer?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((node) => node.offsetParent !== null);

    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = focusables();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      triggerRef.current?.focus();
    };
  }, [open]);

  const resolve = (href: string) =>
    href.startsWith("#") ? (home ? href : `/${href}`) : href;
  const cta = home ? "#get-started" : "/#get-started";

  return (
    <>
      <a
        href="#main"
        className="site-chrome fixed left-3 top-3 z-[3000] -translate-y-[180%] rounded-btn bg-accent px-4 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-accent-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="site-chrome relative z-[60] border-b border-line bg-[#0B0B0D] font-sans">
        <div className="mx-auto flex min-h-[38px] max-w-site items-center gap-2.5 px-5 py-2 md:px-8">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_rgba(16,185,129,0.1)]" />
          <p className="min-w-0 flex-1 text-[11.5px] leading-snug text-body">
            <span className="font-medium text-ink">
              {SITE.status} {SITE.version} is live on npm.
            </span>{" "}
            Zero dependencies, framework-agnostic.
          </p>
          <Link
            href="/docs/"
            className="shrink-0 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.04em] text-accent hover:text-accent-bright"
          >
            Read the docs
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <header
        className={`site-chrome sticky top-0 z-50 border-b bg-canvas/75 font-sans backdrop-blur-xl transition-colors ${
          scrolled ? "border-line bg-canvas/90" : "border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-site items-center gap-7 px-5 md:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-ink"
          >
            <span className="grid h-8 w-8 place-items-center rounded-[7px] border border-accent/30 bg-accent-soft text-accent">
              <GraphMark size={21} />
            </span>
            <span>Grapheway</span>
            <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[8px] font-normal uppercase tracking-[0.06em] text-body">
              beta
            </span>
          </Link>

          <nav aria-label="Primary" className="ml-auto hidden items-center gap-0.5 min-[900px]:flex">
            {NAV.map((item) => {
              const href = resolve(item.href);
              const active = item.href.startsWith("/") && pathname.startsWith("/docs");
              return item.href.startsWith("#") ? (
                <a
                  key={item.href}
                  href={href}
                  className="rounded-md px-2.5 py-2 text-[12.5px] leading-none text-body transition-colors hover:bg-surface hover:text-ink"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={href}
                  className={`rounded-md px-2.5 py-2 text-[12.5px] leading-none transition-colors hover:bg-surface hover:text-ink ${
                    active ? "text-ink" : "text-body"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2.5 min-[900px]:ml-0">
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 px-1 py-2 font-mono text-[10px] text-body transition-colors hover:text-ink min-[900px]:inline-flex"
            >
              <GithubIcon size={15} />
              GitHub
            </a>
            <a
              href={cta}
              className="hidden h-9 items-center gap-2 rounded-btn bg-accent px-3.5 text-[12.5px] font-medium text-accent-ink transition-colors hover:bg-accent-bright min-[900px]:inline-flex"
            >
              Get started
              <ArrowRight size={14} />
            </a>
            <button
              ref={triggerRef}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
              className="grid h-10 w-10 place-items-center rounded-[7px] border border-line text-ink transition-colors hover:bg-surface min-[900px]:hidden"
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="site-menu"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="site-chrome fixed inset-0 z-[100] flex flex-col gap-5 bg-canvas px-5 pb-7 pt-4 font-sans"
        >
          <div className="flex min-h-12 items-center justify-between border-b border-line pb-3.5">
            <span className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em] text-ink">
              <span className="grid h-8 w-8 place-items-center rounded-[7px] border border-accent/30 bg-accent-soft text-accent">
                <GraphMark size={21} />
              </span>
              Grapheway
            </span>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-[7px] border border-line text-ink"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex flex-col">
            {NAV.map((item) => {
              const href = resolve(item.href);
              return item.href.startsWith("#") ? (
                <a
                  key={item.href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center justify-between border-b border-line text-[18px] tracking-[-0.02em] text-ink"
                >
                  {item.label}
                  <ArrowRight size={16} />
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center justify-between border-b border-line text-[18px] tracking-[-0.02em] text-ink"
                >
                  {item.label}
                  <ArrowRight size={16} />
                </Link>
              );
            })}
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-[52px] items-center justify-between border-b border-line text-[18px] tracking-[-0.02em] text-ink"
            >
              GitHub
              <GithubIcon size={16} />
            </a>
          </nav>

          <a
            href={cta}
            onClick={() => setOpen(false)}
            className="flex h-12 items-center justify-center gap-2 rounded-btn bg-accent text-[14px] font-medium text-accent-ink"
          >
            Get started
            <ArrowRight size={15} />
          </a>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.04em] text-faint">
            Open protocol. GPL-3.0. No account, no API key, no fees.
          </p>
        </div>
      )}
    </>
  );
}
