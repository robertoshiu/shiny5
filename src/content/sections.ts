import type { I18n } from "./detailTypes";

export type SectionId = "hero" | "architecture" | "process" | "outcomes" | "delivery" | "technology" | "contact";

/** Equipment GLB under public/assets/models/equipment/ shown on the section's /present slide (spec §7.4). */
export type DeckModel =
  | "cluster_tool" | "litho_scanner" | "thinfilm_cvd" | "diffusion_furnace"
  | "wafer_processor" | "robot_arm" | "vacuum_chamber";

/** Shared by `/` and `/present`: section order and titles come ONLY from here (spec §6.7, §10.6). */
export interface Section {
  id: SectionId;
  /** 1-based; also the deck slide number. */
  order: number;
  title: I18n;
  /** English label; formatted per mode by siteKicker() / deckKicker(). */
  kicker: string;
  deckModel: DeckModel;
  navLabel: I18n;
}

// title.en / navLabel.en: 〔預設〕 pending user confirmation (plan §4 D4). kicker of "outcomes": plan §4 D9.
export const SECTIONS: readonly Section[] = [
  { id: "hero", order: 1, title: { zh: "定位", en: "Positioning" }, kicker: "FORGE", deckModel: "cluster_tool", navLabel: { zh: "定位", en: "Positioning" } },
  { id: "architecture", order: 2, title: { zh: "六層架構", en: "Six-Layer Architecture" }, kicker: "DEFINE", deckModel: "litho_scanner", navLabel: { zh: "架構", en: "Architecture" } },
  { id: "process", order: 3, title: { zh: "8 大工藝 × AI", en: "Eight Process Tools × Frontier AI" }, kicker: "RESOLVE", deckModel: "thinfilm_cvd", navLabel: { zh: "方案", en: "Solutions" } },
  { id: "outcomes", order: 4, title: { zh: "成果與承諾", en: "Outcomes & SLA" }, kicker: "OUTCOMES", deckModel: "diffusion_furnace", navLabel: { zh: "成果", en: "Outcomes" } },
  { id: "delivery", order: 5, title: { zh: "交付方法", en: "Delivery Methodology" }, kicker: "DELIVER", deckModel: "wafer_processor", navLabel: { zh: "交付", en: "Delivery" } },
  { id: "technology", order: 6, title: { zh: "技術深度", en: "Engineering Deep-Dive" }, kicker: "COMPUTE", deckModel: "robot_arm", navLabel: { zh: "技術", en: "Technology" } },
  { id: "contact", order: 7, title: { zh: "聯絡", en: "Contact" }, kicker: "ENGAGE", deckModel: "vacuum_chamber", navLabel: { zh: "聯絡", en: "Contact" } },
];

/** Header anchor nav (spec §5.2): 架構 · 方案 · 技術 · 交付. */
export const HEADER_NAV: readonly SectionId[] = ["architecture", "process", "technology", "delivery"];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<SectionId, Section>;

const pad = (n: number) => String(n).padStart(2, "0");
/** Scroll-site kicker, e.g. "// 02 · DEFINE". */
export const siteKicker = (s: Section) => `// ${pad(s.order)} · ${s.kicker}`;
/** /present kicker, e.g. "03 // RESOLVE" (spec §7.5). */
export const deckKicker = (s: Section) => `${pad(s.order)} // ${s.kicker}`;
