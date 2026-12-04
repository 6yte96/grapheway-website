"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NAV_LINKS, SITE } from "./data";
import { ArrowRight, CloseIcon, GithubIcon, GraphMark, MenuIcon } from "./icons";

export function DevHeader() {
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
    const getFocusables = () =>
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
      const focusables = getFocusables();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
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

  return (
    <>
      <a className="dev-skip" href="#main">
        Skip to content
      </a>

      <div className="dev-announce">
        <div className="dev-wrap dev-announce__inner">
          <span className="dev-announce__dot" aria-hidden="true" />
          <p>
            <strong>{SITE.status} {SITE.version} is live on npm.</strong>{" "}
            Zero dependencies, framework-agnostic.
          </p>
          <Link href="/docs/" className="dev-announce__link">
            Read the docs
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <header className={`dev-header ${scrolled ? "is-stuck" : ""}`}>
        <div className="dev-wrap dev-header__inner">
          <Link href="/" className="dev-brand">
            <span className="dev-brand__mark">
              <GraphMark size={21} />
            </span>
            <span className="dev-brand__name">Grapheway</span>
            <span className="dev-brand__beta">beta</span>
          </Link>

          <nav className="dev-nav" aria-label="Primary">
            {NAV_LINKS.map((item) =>
              item.href.startsWith("#") ? (
                <a key={item.href} href={item.href} className="dev-nav__link">
                  {item.label}
                </a>
              ) : (
                <Link key={item.href} href={item.href} className="dev-nav__link">
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="dev-header__actions">
            <a
              className="dev-gh"
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
            >
              <GithubIcon size={15} />
              <span>GitHub</span>
            </a>
            <a className="dev-btn dev-btn--accent dev-btn--sm" href="#get-started">
              Get started
              <ArrowRight size={14} />
            </a>
            <button
              ref={triggerRef}
              type="button"
              className="dev-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="dev-mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          className="dev-drawer"
          id="dev-mobile-menu"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="dev-drawer__top">
            <span className="dev-brand__name">Grapheway</span>
            <button
              ref={closeRef}
              type="button"
              className="dev-drawer__close"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <nav className="dev-drawer__nav" aria-label="Mobile">
            {NAV_LINKS.map((item) =>
              item.href.startsWith("#") ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <ArrowRight size={16} />
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <ArrowRight size={16} />
                </Link>
              ),
            )}
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              GitHub
              <GithubIcon size={16} />
            </a>
          </nav>
          <a
            className="dev-btn dev-btn--accent dev-drawer__cta"
            href="#get-started"
            onClick={() => setOpen(false)}
          >
            Get started
            <ArrowRight size={15} />
          </a>
          <p className="dev-drawer__note">
            Open protocol. GPL-3.0. No account, no API key, no fees.
          </p>
        </div>
      )}
    </>
  );
}
