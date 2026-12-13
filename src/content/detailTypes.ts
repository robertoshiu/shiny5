/**
 * Types for the per-slide "INSPECT" (近觀) drill-down detail content,
 * transplanted from the ShinyLogic (顯藝科技) shiny3 site's page tables/sections.
 * Rendered by src/components/chrome/InspectPanel.tsx as a collapsible accordion
 * over the focused-model background. Every string is bilingual (zh-Hant / en) so
 * the panel follows the EN / 中 language toggle.
 */
import type { StatId } from "./stats";

/** Bilingual string. `en` falls back to `zh` at render time if left empty. */
export type I18n = { zh: string; en: string };

export interface DefItem {
  term: I18n;
  desc: I18n;
  tag?: I18n;
}
export interface CardItem {
  title: I18n;
  body: I18n;
  tag?: I18n;
}

/** Interactive components that a /present detail panel can embed (spec §6.7). */
export type ComponentId = "architecture" | "process";

/** One renderable block inside a section. */
export type DetailBlock =
  /** Stat grid — values come ONLY from src/content/stats.ts (spec §10.5). */
  | { kind: "stats"; ids: readonly StatId[] }
  | { kind: "table"; columns: I18n[]; rows: I18n[][] }
  | { kind: "defs"; items: DefItem[] }
  | { kind: "cards"; items: CardItem[] }
  | { kind: "list"; items: I18n[] }
  | { kind: "component"; id: ComponentId };

/** A collapsible section in the inspect panel. No background image: images never sit under text (spec §4.1.1). */
export interface DetailSection {
  heading: I18n;
  kicker?: string;
  figure?: { src: string; srcSmall?: string; srcWidth?: number; alt: I18n; poster?: string };
  block: DetailBlock;
}

/** All drill-down content for one /present slide. */
export interface SlideDetail {
  slug: string;
  lede?: I18n;
  sections: DetailSection[];
}
