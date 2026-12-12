"use client";

import { Fragment, useId, useRef, type KeyboardEvent } from "react";
// clsx, not cn: tailwind-merge reads the custom text-* size tokens (text-small, text-caption …) as colours and drops them.
import { clsx } from "clsx";
import "./architecture.css";
import { LAYER_BY_ID, MODULES, type Layer, type LayerId, type Module, type ModuleId } from "@/content/architecture";
import { UI } from "@/content/site";
import { Chip } from "@/components/ui/Chip";
import { Tag } from "@/components/ui/Tag";
import { useT } from "@/lib/lang";
import { LAYER_ORDER, useArchitectureState } from "./useArchitectureState";

const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<ModuleId, Module>;

/*
 * One DOM for both layouts (container queries, so it also works inside the ~640px /present panel):
 * - narrow (< @3xl = 48rem): one column in LAYER_ORDER; flow arrows turn downwards; the selected layer's
 *   detail sits right below its button (accordion, one at a time).
 * - wide (@3xl): 7 columns = 4 layer boxes + 3 flow-arrow columns (3rem each). Rows: L5 / L1→L4 / loop / L6 / detail.
 *   All six layer details share row 5, so the panel keeps the height of the longest one while autoplay switches.
 */
const CELL: Record<LayerId, string> = {
  L5: "@3xl:col-span-full @3xl:row-start-1",
  L1: "@3xl:col-start-1 @3xl:row-start-2",
  L2: "@3xl:col-start-3 @3xl:row-start-2",
  L3: "@3xl:col-start-5 @3xl:row-start-2",
  L4: "@3xl:col-start-7 @3xl:row-start-2",
  L6: "@3xl:col-span-full @3xl:row-start-4",
};
/** Flow arrow after L1, L2, L3 (spec §6.1: three cyan arrows L1 → L4). */
const FLOW_CELL: Partial<Record<LayerId, string>> = {
  L1: "@3xl:col-start-2",
  L2: "@3xl:col-start-4",
  L3: "@3xl:col-start-6",
};
/** Loop ends at the centre of the first / last box column on the wide grid: half a box = (100% − 3 arrow columns) / 8. */
const LOOP_LEFT = "left-[calc((100%_-_9rem)/8)]";
const LOOP_RIGHT = "right-[calc((100%_-_9rem)/8)]";

const PRESSED = "border-gold bg-gold-tint text-text";
const UNPRESSED = "border-line text-text-2 hover:border-line-strong hover:text-text";
const LABEL = "text-caption text-text-3";

export function ArchitectureDiagram() {
  const rootRef = useRef<HTMLDivElement>(null);
  const s = useArchitectureState(rootRef);
  const t = useT();
  const uid = useId();
  const detailId = (id: string) => `${uid}-detail-${id}`;
  const mod = MODULE_BY_ID[s.module];
  const highlighted = new Set<LayerId>(s.view === "module" ? mod.layers : [s.layer]);

  const onLayerKeyDown = (e: KeyboardEvent<HTMLButtonElement>, id: LayerId) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    // Wraps at both ends (L6 → L5, L5 → L6).
    const next = LAYER_ORDER[(LAYER_ORDER.indexOf(id) + step + LAYER_ORDER.length) % LAYER_ORDER.length];
    s.selectLayer(next);
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-arch-layer="${next}"]`)?.focus();
  };

  return (
    <div
      ref={rootRef}
      data-arch=""
      data-view={s.view}
      data-autoplay={s.autoplay ? "on" : "off"}
      onPointerDownCapture={s.markInteracted}
      onKeyDownCapture={s.markInteracted}
      // Tabbing in is a key press aimed at the diagram, but its keydown fires on the element focus leaves.
      onFocusCapture={s.markInteracted}
      // Assistive tech and voice control can activate a button with a bare click (no pointer, key or focus event first).
      onClickCapture={s.markInteracted}
      className="@container"
    >
      <div className="flex flex-col gap-6 rounded border border-line bg-surface-1 p-4 @3xl:p-8">
        <div className="flex flex-wrap gap-2">
          {(["layer", "module"] as const).map((v) => (
            <button
              key={v}
              type="button"
              data-arch-view={v}
              aria-pressed={s.view === v}
              onClick={() => s.setView(v)}
              className={clsx("cursor-pointer rounded border px-4 py-2 text-small transition-colors duration-200 ease-out", s.view === v ? PRESSED : UNPRESSED)}
            >
              {t(v === "layer" ? UI.viewByLayer : UI.viewByModule)}
            </button>
          ))}
          {s.canPause && (
            // WCAG 2.2.2: the arrows move continuously, so they get a pause control (secondary-button style, 40px target).
            <button
              type="button"
              data-arch-flow-toggle=""
              aria-label={t(s.paused ? UI.playFlow : UI.pauseFlow)}
              onClick={s.togglePaused}
              className="ml-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center self-center rounded border border-line-strong text-text transition-colors duration-200 ease-out hover:border-gold hover:text-gold"
            >
              <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" focusable="false" className="h-4 w-4">
                <path d={s.paused ? "M5 3.5v9l7.5-4.5z" : "M5.5 3.5v9M10.5 3.5v9"} />
              </svg>
            </button>
          )}
        </div>

        {s.view === "module" && (
          <>
            {/* Narrow: one row that scrolls sideways on its own (spec §6.5); py-1 / px-1 keep the focus outline unclipped. */}
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 @3xl:flex-wrap @3xl:overflow-visible">
              {MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-arch-module={m.id}
                  aria-pressed={s.module === m.id}
                  aria-controls={detailId("module")}
                  onClick={() => s.setModule(m.id)}
                  className={clsx(
                    "shrink-0 cursor-pointer whitespace-nowrap rounded border px-3 py-1 text-caption transition-colors duration-200 ease-out",
                    s.module === m.id ? PRESSED : UNPRESSED,
                  )}
                >
                  {t(m.name)}
                </button>
              ))}
            </div>
            <ModuleDetail module={mod} id={detailId("module")} />
          </>
        )}

        <div className="grid grid-cols-1 gap-2 @3xl:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)_3rem_minmax(0,1fr)_3rem_minmax(0,1fr)] @3xl:gap-x-0 @3xl:gap-y-4">
          {LAYER_ORDER.map((id) => {
            const l = LAYER_BY_ID[id];
            const on = highlighted.has(id);
            const expanded = s.view === "layer" && s.layer === id;
            const spanning = id === "L5" || id === "L6";
            const flow = FLOW_CELL[id];
            return (
              <Fragment key={id}>
                <button
                  type="button"
                  data-arch-layer={id}
                  aria-pressed={on}
                  aria-expanded={expanded}
                  aria-controls={detailId(id)}
                  onClick={() => s.selectLayer(id)}
                  onKeyDown={(e) => onLayerKeyDown(e, id)}
                  // Only the border animates: autoplay must never leave a half-blended background behind.
                  className={clsx(
                    "flex min-w-0 cursor-pointer flex-col items-start rounded border p-4 text-left transition-[border-color] duration-200 ease-out",
                    on ? "border-gold bg-gold-tint" : "border-line bg-surface-2 hover:border-line-strong",
                    id === "L6" && "border-dashed",
                    spanning && "@3xl:flex-row @3xl:items-baseline @3xl:gap-4",
                    CELL[id],
                  )}
                >
                  <span className="block text-small font-bold text-text">{t(l.name)}</span>
                  <span className={clsx("mt-1 block text-caption text-text-2", spanning && "@3xl:mt-0")}>{t(l.short)}</span>
                </button>
                <LayerDetail
                  layer={l}
                  id={detailId(id)}
                  expanded={expanded}
                  className={expanded ? "block" : s.view === "layer" ? "hidden @3xl:invisible @3xl:block" : "hidden"}
                />
                {flow && <FlowArrow playing={s.flowing} className={flow} />}
                {id === "L4" && <FeedbackLoop label={t(UI.feedbackLoop)} />}
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LayerDetail({ layer: l, id, expanded, className }: { layer: Layer; id: string; expanded: boolean; className: string }) {
  const t = useT();
  return (
    <div
      id={id}
      data-arch-detail={expanded ? "" : undefined}
      className={clsx("rounded border border-line bg-surface-2 p-4 @3xl:col-span-full @3xl:row-start-5 @3xl:p-6", className)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-h3-m @3xl:text-h3 text-text">{t(l.name)}</h3>
        <p className="flex items-center gap-2">
          <span className={LABEL}>{t(UI.commitment)}</span>
          <Tag>{t(l.tag)}</Tag>
        </p>
      </div>
      <dl className="mt-4 grid gap-4 @3xl:grid-cols-2 @3xl:gap-6">
        <div>
          <dt className={LABEL}>{t(UI.pain)}</dt>
          <dd className="mt-1 max-w-measure text-small text-text-2">{t(l.pain)}</dd>
        </div>
        <div>
          <dt className={LABEL}>{t(UI.approach)}</dt>
          <dd className="mt-1 max-w-measure text-small text-text-2">{t(l.approach)}</dd>
        </div>
        <div className="@3xl:col-span-2">
          <dt className={LABEL}>{t(UI.components)}</dt>
          <dd className="mt-2">
            <ul className="flex flex-wrap gap-2">
              {l.components.map((c) => (
                <li key={c.zh}>
                  <Chip>{t(c)}</Chip>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ModuleDetail({ module: m, id }: { module: Module; id: string }) {
  const t = useT();
  return (
    // Wide: shown under the diagram like the layer detail (order-last); narrow: right under the chip row.
    <div id={id} data-arch-detail="" aria-live="polite" className="rounded border border-line bg-surface-2 p-4 @3xl:order-last @3xl:p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-h3-m @3xl:text-h3 text-text">{t(m.name)}</h3>
        <Tag>{t(m.tag)}</Tag>
      </div>
      <p className="mt-4 max-w-measure text-small text-text-2">{t(m.body)}</p>
      <p className="mt-4 text-small text-text">
        <span className={LABEL}>{t(UI.spans)}</span> {m.layers.join(" · ")}
      </p>
    </div>
  );
}

/** Cyan data-flow arrow (spec §6.1, §6.4); points down in the narrow stack, right on the wide grid. */
function FlowArrow({ playing, className }: { playing: boolean; className: string }) {
  return (
    <div aria-hidden className={clsx("flex h-6 items-center justify-center @3xl:row-start-2 @3xl:h-auto", className)}>
      <svg
        data-arch-flow=""
        data-playing={String(playing)}
        viewBox="0 0 40 16"
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        className="h-4 w-10 rotate-90 @3xl:rotate-0"
      >
        <path className="arch-flow-line stroke-cyan" d="M4 8h31" />
        <path className="stroke-cyan" d="m31 4 4 4-4 4" />
      </svg>
    </div>
  );
}

/** Gold decision loop from L4 back to L1 (spec §6.1). Wide: U-shaped line under the L1–L4 row; narrow: icon + label after L4. */
function FeedbackLoop({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 @3xl:relative @3xl:col-span-full @3xl:row-start-3 @3xl:h-12 @3xl:justify-center">
      <span aria-hidden className={clsx("absolute -top-4 bottom-1/2 hidden @3xl:block", LOOP_LEFT, LOOP_RIGHT)}>
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" fill="none" focusable="false" className="block h-full w-full overflow-visible">
          <path d="M100 0v10H0V0" className="stroke-gold" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      <svg
        aria-hidden
        viewBox="0 0 12 8"
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        className={clsx("absolute -top-4 hidden h-2 w-3 -translate-x-1/2 overflow-visible @3xl:block", LOOP_LEFT)}
      >
        <path d="m1 7 5-6 5 6" className="stroke-gold" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        className="h-4 w-4 shrink-0 @3xl:hidden"
      >
        <path d="M13 13H5a2 2 0 0 1-2-2V3M1 5l2-2 2 2" className="stroke-gold" />
      </svg>
      <p className="bg-surface-1 text-small text-gold @3xl:relative @3xl:px-3">{label}</p>
    </div>
  );
}
