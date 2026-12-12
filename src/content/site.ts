import type { I18n } from "./detailTypes";

export const SITE_NAME = "顯藝科技 ShinyLogic";
export const CONTACT_EMAIL = "quito@shinylogic.com";

/** UI strings. zh from the spec (except mainNav / langGroup / copied, see plan §4 D4); en marked 〔預設〕 pending user confirmation. */
export const UI = {
  ctaConsult: { zh: "預約技術諮詢", en: "Book a technical consultation" },
  ctaArchitecture: { zh: "看六層架構", en: "See the six-layer architecture" },
  presentMode: { zh: "簡報模式", en: "Presentation mode" },
  careers: { zh: "招募", en: "Careers" },
  menu: { zh: "選單", en: "Menu" }, // 〔預設〕 mobile menu (user decision 2026-12-13)
  menuClose: { zh: "關閉選單", en: "Close menu" }, // 〔預設〕
  mainNav: { zh: "主要導覽", en: "Main navigation" },
  langGroup: { zh: "語言", en: "Language" },
  viewByLayer: { zh: "依架構層", en: "By layer" },
  viewByModule: { zh: "依交付模組", en: "By delivery module" },
  pain: { zh: "痛點", en: "Pain point" },
  approach: { zh: "做法", en: "Approach" },
  components: { zh: "元件", en: "Components" },
  commitment: { zh: "承諾", en: "Commitment" },
  spans: { zh: "橫跨", en: "Spans" },
  feedbackLoop: { zh: "決策閉環：Agentic RAG 回饋製程配方", en: "Decision loop: Agentic RAG feeds back into process recipes" },
  pauseFlow: { zh: "暫停資料流動畫", en: "Pause data-flow animation" }, // architecture pause control (user decision 2026-12-13)
  playFlow: { zh: "播放資料流動畫", en: "Play data-flow animation" },
  standards: { zh: "遵循標準", en: "Standards we align to" },
  copyEmail: { zh: "複製 email", en: "Copy email" },
  copied: { zh: "已複製", en: "Copied" },
  fabName: { zh: "貴廠名稱", en: "Your fab name" },
  presentTagline: { zh: "把設備數據，鍛造成可決策的智能", en: "Forging equipment data into decision-grade intelligence" },
  presentMenuLabel: { zh: "探索六層全棧", en: "Explore the stack" },
  closeIndex: { zh: "關閉索引（Esc）", en: "Close index (Escape)" },
  closeInspect: { zh: "關閉詳情面板（Esc）", en: "Close inspect panel (Escape)" },
} as const satisfies Record<string, I18n>;
