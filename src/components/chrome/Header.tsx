"use client";

import { Logo } from "./Logo";
import { SITE_NAME, UI } from "@/content/site";
import { useT } from "@/lib/lang";

interface HeaderProps {
  onOpenMenu: () => void;
  /** Hide the whole header (e.g. while the inspect panel is open). */
  hidden?: boolean;
}

function HamburgerIcon() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <rect y="0" width="22" height="1.5" fill="currentColor" />
      <rect y="6" width="22" height="1.5" fill="currentColor" />
      <rect y="12" width="22" height="1.5" fill="currentColor" />
    </svg>
  );
}

export function Header({ onOpenMenu, hidden = false }: HeaderProps) {
  const t = useT();
  if (hidden) return null;
  return (
    <>
      {/* ---- Top-left: tagline (desktop) / logo + name (mobile) ---- */}
      <div className="pointer-events-auto fixed left-4 top-4 z-20 hidden rounded bg-panel-90 px-4 py-2 text-small text-text md:left-12 md:top-8 md:block">
        {t(UI.presentTagline)}
      </div>
      <div className="pointer-events-auto fixed left-4 top-4 z-20 flex items-center gap-2 rounded bg-panel-90 px-3 py-1 text-small text-text md:hidden">
        <Logo size={32} />
        <span>{SITE_NAME}</span>
      </div>

      {/* ---- Top-right: index trigger ---- */}
      <button
        type="button"
        data-present-index-trigger
        onClick={onOpenMenu}
        aria-label={t(UI.presentMenuLabel)}
        className="fixed right-4 top-4 z-20 flex cursor-pointer items-center gap-3 rounded border border-line-strong bg-panel-90 px-3 py-3 text-small text-text transition-colors duration-200 ease-out hover:border-gold md:right-12 md:top-8"
      >
        <span className="hidden md:inline">{t(UI.presentMenuLabel)}</span>
        <HamburgerIcon />
      </button>
    </>
  );
}
