"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useLang, useT } from "@/lib/lang";
import type { SlideDetail, DetailBlock, I18n } from "@/content/detailTypes";
import { UI } from "@/content/site";
import { asset } from "@/lib/asset";
import { usePrefersReducedMotion } from "@/lib/motion";
import { ArchitectureDiagram } from "@/components/architecture/ArchitectureDiagram";
import { ProcessGrid } from "@/components/site/process/ProcessGrid";
import { StatGrid } from "@/components/ui/StatGrid";
import { Tag } from "@/components/ui/Tag";

/* ── Types ───────────────────────────────────────────────────────────────── */

interface Props {
  detail: SlideDetail;
  onClose: () => void;
}

/* ── Bilingual helper ────────────────────────────────────────────────────── */

function tStr(s: I18n, lang: "中" | "EN"): string {
  return lang === "中" ? s.zh : (s.en || s.zh);
}

/** Starts muted/looped playback on the client only when reduced motion is off (never an autoplay attribute in the static HTML); otherwise stays paused with controls (DESIGN §6). */
function InspectVideo({ src, poster, alt }: { src: string; poster?: string; alt: string }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // `reduced` still holds the server snapshot during hydration, so ask the browser directly.
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
    else video.play().catch(() => {});
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      controls={reduced}
      preload="none"
      aria-label={alt}
      className="mb-4 block w-full rounded border border-line"
    />
  );
}

/* ── Block renderers ─────────────────────────────────────────────────────── */

type Lang = "中" | "EN";

function TableBlock({ block, lang }: { block: Extract<DetailBlock, { kind: "table" }>; lang: Lang }) {
  // Container query: a real table when the panel is wide, stacked row blocks below @xl.
  return (
    <div className="@container">
      <div className="hidden overflow-x-auto @xl:block">
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr>
              {block.columns.map((col, i) => (
                <th key={i} className="whitespace-nowrap border-b border-line-strong px-3 py-2 font-bold text-text">
                  {tStr(col, lang)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className="border-b border-line px-3 py-2 align-top text-text-2">
                    {tStr(cell, lang)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="m-0 list-none p-0 @xl:hidden">
        {block.rows.map((row, ri) => (
          <li key={ri} className="border-b border-line py-3">
            <div className="text-small font-bold text-text">{tStr(row[0], lang)}</div>
            <dl className="m-0 mt-2 flex flex-col gap-2">
              {row.slice(1).map((cell, ci) => (
                <div key={ci}>
                  <dt className="font-mono text-caption text-text-2">{tStr(block.columns[ci + 1], lang)}</dt>
                  <dd className="m-0 text-small text-text-2">{tStr(cell, lang)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DefsBlock({ block, lang }: { block: Extract<DetailBlock, { kind: "defs" }>; lang: Lang }) {
  return (
    <div>
      {block.items.map((item, i) => (
        <div key={i} className="flex gap-4 border-b border-line py-3">
          <div className="w-32 shrink-0">
            <div className="text-small font-bold text-text">{tStr(item.term, lang)}</div>
            {item.tag && (
              <div className="mt-2">
                <Tag>{tStr(item.tag, lang)}</Tag>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 text-small text-text-2">{tStr(item.desc, lang)}</div>
        </div>
      ))}
    </div>
  );
}

function CardsBlock({ block, lang }: { block: Extract<DetailBlock, { kind: "cards" }>; lang: Lang }) {
  return (
    <div className="flex flex-col gap-2">
      {block.items.map((item, i) => (
        <div key={i} className="rounded border border-line p-4">
          <div className="mb-2 flex flex-wrap items-start gap-2">
            <span className="text-small font-bold text-text">{tStr(item.title, lang)}</span>
            {item.tag && <Tag>{tStr(item.tag, lang)}</Tag>}
          </div>
          <div className="text-small text-text-2">{tStr(item.body, lang)}</div>
        </div>
      ))}
    </div>
  );
}

function ListBlock({ block, lang }: { block: Extract<DetailBlock, { kind: "list" }>; lang: Lang }) {
  return (
    <ul className="m-0 list-none p-0">
      {block.items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 border-b border-line py-2 text-small text-text">
          <span aria-hidden className="mt-2 block h-[6px] w-[6px] shrink-0 bg-gold" />
          {tStr(item, lang)}
        </li>
      ))}
    </ul>
  );
}

function BlockRenderer({ block, lang }: { block: DetailBlock; lang: Lang }) {
  switch (block.kind) {
    case "stats":
      return (
        <div className="rounded bg-surface-2 p-4">
          <StatGrid ids={block.ids} />
        </div>
      );
    case "table":
      return <TableBlock block={block} lang={lang} />;
    case "defs":
      return <DefsBlock block={block} lang={lang} />;
    case "cards":
      return <CardsBlock block={block} lang={lang} />;
    case "list":
      return <ListBlock block={block} lang={lang} />;
    case "component":
      return block.id === "architecture" ? <ArchitectureDiagram /> : <ProcessGrid />;
  }
}

/* ── InspectPanel ────────────────────────────────────────────────────────── */

export function InspectPanel({ detail, onClose }: Props) {
  const lang: Lang = useLang() === "en" ? "EN" : "中";
  const t = useT();
  // First section open by default; others collapsed
  const [openSections, setOpenSections] = useState<Set<number>>(() => new Set([0]));

  const toggleSection = useCallback((i: number) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }, []);

  // Prevent wheel events from propagating to the 3D slider beneath
  const stopWheel = useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <div
      onWheel={stopWheel}
      className="pointer-events-auto fixed inset-y-0 left-0 z-40 w-full overflow-y-auto overflow-x-hidden border-r border-line bg-panel-90 md:w-[min(640px,62vw)]"
    >
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 flex items-start gap-4 border-b border-line bg-bg px-6 pb-4 pt-6">
        <div className="min-w-0 flex-1">
          {detail.lede && <p className="m-0 text-small text-text-2">{tStr(detail.lede, lang)}</p>}
        </div>
        <button
          onClick={onClose}
          aria-label={t(UI.closeInspect)}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border border-line-strong text-text hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          ×
        </button>
      </div>

      {/* ── Accordion sections ───────────────────────────────────────────── */}
      <div className="pb-12">
        {detail.sections.map((section, i) => {
          const isOpen = openSections.has(i);

          return (
            <div key={i} className="border-b border-line">
              {/* Accordion trigger */}
              <button
                aria-expanded={isOpen}
                aria-controls={`inspect-section-body-${i}`}
                id={`inspect-section-heading-${i}`}
                onClick={() => toggleSection(i)}
                className="flex w-full cursor-pointer items-start gap-4 px-6 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
              >
                {/* Chevron arrow */}
                <span
                  aria-hidden
                  className={`mt-2 block h-2 w-2 shrink-0 border-b-2 border-r-2 border-gold transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "-rotate-[135deg]" : "rotate-45"}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-h3-m font-bold text-text">{tStr(section.heading, lang)}</div>
                  {section.kicker && (
                    <div className="mt-1 font-mono text-kicker-m text-text-2">{section.kicker}</div>
                  )}
                </div>
              </button>

              {/* Collapsible content — CSS grid trick for smooth height animation */}
              <div
                id={`inspect-section-body-${i}`}
                role="region"
                aria-labelledby={`inspect-section-heading-${i}`}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="overflow-hidden">
                  <div className="px-6 pb-6 pt-1">
                    {section.figure &&
                      (section.figure.src.endsWith(".mp4") ? (
                        isOpen && (
                          <InspectVideo
                            src={asset(section.figure.src)}
                            poster={section.figure.poster ? asset(section.figure.poster) : undefined}
                            alt={tStr(section.figure.alt, lang)}
                          />
                        )
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset(section.figure.src)}
                          alt={tStr(section.figure.alt, lang)}
                          loading="lazy"
                          className="mb-4 block w-full rounded border border-line"
                        />
                      ))}
                    <BlockRenderer block={section.block} lang={lang} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
