import type { I18n } from "./detailTypes";

/** Every number shown anywhere on the site lives here (spec §6.7, §10.5). */
export interface Stat {
  value: string;
  label: I18n;
  sub?: I18n;
}

export const STATS = {
  rto: { value: "≤4hr", label: { zh: "DR RTO", en: "DR RTO" }, sub: { zh: "關鍵系統 · 溫備援跨區域", en: "Critical systems · cross-region warm standby" } },
  rpo: { value: "≤15min", label: { zh: "DR RPO", en: "DR RPO" }, sub: { zh: "異步複製 · 數據損失上限", en: "Async replication · data-loss ceiling" } },
  slo: { value: "≥95%", label: { zh: "系統 SLO", en: "System SLO" }, sub: { zh: "全系統可用性 · SOC 24×7 監控", en: "Full-system availability · SOC 24×7 monitoring" } },
  yield: { value: "≥90%", label: { zh: "良率目標", en: "Yield Target" }, sub: { zh: "SPC/YMS 閉環 · APC R2R+FDC", en: "SPC/YMS loop · APC R2R+FDC" } },
  aiCoverage: { value: "8/8", label: { zh: "工藝設備 AI 覆蓋", en: "Tool-Level AI Coverage" }, sub: { zh: "每台機台對標 2024–2026 年前沿模型", en: "Every tool matched to a 2024–2026 frontier model" } },
  gates: { value: "8 Gate", label: { zh: "交付管控", en: "Delivery Governance" }, sub: { zh: "四階段 · RACI 唯一 A · 三級升級", en: "4 phases · single RACI A · 3-level escalation" } },
  archive: { value: "100%", label: { zh: "模板歸檔", en: "Template Archive" }, sub: { zh: "跨廠複製就緒 · 知識資產保全", en: "Cross-fab replication ready · knowledge-asset preservation" } },
  tco: { value: "3yr", label: { zh: "3 年 TCO", en: "3-yr TCO" }, sub: { zh: "一次性建置 + 年度維運，三年全生命週期", en: "One-time build + annual managed services · three-year total lifecycle" } },
  fab300Modules: { value: "7", label: { zh: "FAB300 模組", en: "FAB300 Modules" }, sub: { zh: "高量產 MES 全模組", en: "Full HVM MES module set" } },
  bandwidth: { value: "800Gb/s", label: { zh: "網絡頻寬", en: "Network Bandwidth" }, sub: { zh: "XDR 全互聯", en: "XDR full interconnect" } },
  raci: { value: "1 A", label: { zh: "每議題唯一負責人", en: "Accountable per Issue" }, sub: { zh: "RACI 強制執行，無層級審批迴圈", en: "RACI enforced, no approval loops" } },
  riskTiers: { value: "3 Tiers", label: { zh: "風險升級", en: "Risk Escalation" }, sub: { zh: "紅 / 黃 / 綠，透明可視", en: "Red / Amber / Green — always visible" } },
  drDrills: { value: "Quarterly", label: { zh: "DR 演練", en: "DR Drills" }, sub: { zh: "納入季度 Review 閉環", en: "integrated into the quarterly review cycle" } },
} as const satisfies Record<string, Stat>;

export type StatId = keyof typeof STATS;

export const STAT_GROUPS = {
  /** §5.3 區段 1 預設的 4 個關鍵數字 */
  hero: ["rto", "slo", "aiCoverage", "archive"],
  /** §5.3 區段 4 數字網格 */
  outcomes: ["rto", "rpo", "slo", "yield", "aiCoverage", "gates", "archive", "tco"],
  /** §7.4 第 4 張卡面的 2–3 個大數字（D12） */
  outcomesFace: ["rto", "slo", "yield"],
  /** technology 近觀第 1 節 */
  technology: ["rto", "rpo", "fab300Modules", "bandwidth"],
  /** /careers 文化數字（D13） */
  culture: ["gates", "raci", "riskTiers", "drDrills", "archive"],
} as const satisfies Record<string, readonly StatId[]>;
