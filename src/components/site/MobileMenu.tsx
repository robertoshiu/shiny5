"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogoMark } from "@/components/brand/LogoMark";
import { HEADER_NAV, SECTION_BY_ID } from "@/content/sections";
import { SITE_NAME, UI } from "@/content/site";
import { T, useT } from "@/lib/lang";
import { useMediaQuery } from "@/lib/motion";
import { LangToggle } from "./LangToggle";

const FOCUSABLE = "a[href], button:not([disabled])";
const BTN = "h-10 rounded border border-line-strong px-3 text-small text-text transition-colors duration-200 ease-out hover:border-gold hover:text-gold motion-reduce:transition-none";
const ROW = "block border-b border-line py-4 transition-colors duration-200 ease-out hover:text-gold motion-reduce:transition-none";

/** Below md: menu button + full-screen solid overlay with the header nav, 簡報模式 and careers. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const t = useT();
  const pathname = usePathname();
  const [seenPath, setSeenPath] = useState(pathname);
  const desktop = useMediaQuery("(min-width: 768px)");
  // Close on route change (e.g. Back) and when the viewport reaches md+, where the overlay is hidden.
  if (pathname !== seenPath) { setSeenPath(pathname); setOpen(false); }
  if (desktop && open) setOpen(false);
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      dialogRef.current?.querySelector<HTMLElement>("[data-menu-close]")?.focus();
      const root = document.documentElement;
      const prev = root.style.overflow;
      root.style.overflow = "hidden";
      return () => { root.style.overflow = prev; };
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      buttonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialogRef.current.contains(active)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <button ref={buttonRef} type="button" aria-expanded={open} aria-controls={`${id}-menu`} onClick={() => setOpen(true)} className={`${BTN} md:hidden`}>
        <T s={UI.menu} />
      </button>
      {open && createPortal(
        <div ref={dialogRef} id={`${id}-menu`} role="dialog" aria-modal="true" aria-label={t(UI.menu)}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg transition-opacity duration-200 ease-out starting:opacity-0 motion-reduce:transition-none md:hidden">
          <div className="flex h-16 shrink-0 items-center gap-6 border-b border-line px-6">
            <Link href="/" aria-label={SITE_NAME} onClick={close} className="flex items-center text-gold">
              <LogoMark className="h-7 w-auto" />
            </Link>
            <div className="ml-auto flex items-center gap-4">
              <LangToggle />
              <button type="button" data-menu-close onClick={close} className={BTN}><T s={UI.menuClose} /></button>
            </div>
          </div>
          <nav aria-label={t(UI.mainNav)} className="px-6 py-8">
            <ul>
              {HEADER_NAV.map((sid) => (
                <li key={sid}>
                  <Link href={`/#${sid}`} onClick={close} className={`${ROW} text-h3-m text-text`}><T s={SECTION_BY_ID[sid].navLabel} /></Link>
                </li>
              ))}
              <li><Link href="/present/" prefetch={false} onClick={close} className={`${ROW} text-body-m text-text-2`}><T s={UI.presentMode} /></Link></li>
              <li><Link href="/careers/" onClick={close} className={`${ROW} text-body-m text-text-2`}><T s={UI.careers} /></Link></li>
            </ul>
          </nav>
        </div>,
        document.body,
      )}
    </>
  );
}
