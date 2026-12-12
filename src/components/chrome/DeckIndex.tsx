"use client";

import { useEffect, useRef } from "react";
import { SECTIONS } from "@/content/sections";
import { UI } from "@/content/site";
import { useT } from "@/lib/lang";

const pad = (n: number) => String(n).padStart(2, "0");

interface DeckIndexProps {
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function DeckIndex({ onSelect, onClose }: DeckIndexProps) {
  const t = useT();
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    firstRef.current?.focus();
  }, []);

  // Keep Tab / Shift+Tab inside the dialog.
  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const items = e.currentTarget.querySelectorAll<HTMLElement>("button");
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      data-present-index
      onKeyDown={trapTab}
      role="dialog"
      aria-modal="true"
      aria-label={t(UI.presentMenuLabel)}
      className="fixed inset-0 z-40 overflow-y-auto bg-bg"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close index (Escape)"
        className="fixed right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-line-strong text-text hover:border-gold md:right-12 md:top-8"
      >
        ×
      </button>
      <ol className="mx-auto max-w-content px-6 py-24">
        {SECTIONS.map((s, n) => (
          <li key={s.id} className="border-b border-line">
            <button
              ref={n === 0 ? firstRef : undefined}
              type="button"
              onClick={() => onSelect(n)}
              className="flex w-full cursor-pointer items-baseline gap-6 py-4 text-left"
            >
              <span className="font-mono text-kicker-m md:text-kicker text-gold">{pad(s.order)}</span>
              <span className="text-h2-m md:text-h2 text-text">{t(s.title)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
