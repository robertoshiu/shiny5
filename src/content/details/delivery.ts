import type { CardItem, DefItem, DetailBlock, DetailSection, I18n, SlideDetail } from "../detailTypes";

/** 六大交付工作流 × 四階段 (the /present delivery table). */
export const WORKSTREAM_TABLE: Extract<DetailBlock, { kind: "table" }> = {
  kind: "table",
  columns: [
    { zh: "類別", en: "Category" },
    { zh: "P1 建廠期 (M1–M6)", en: "P1 Site Build (M1–M6)" },
    { zh: "P2 裝機期 (M7–M15)", en: "P2 Installation (M7–M15)" },
    { zh: "P3 試產期 (M16–M21)", en: "P3 Pilot Production (M16–M21)" },
    { zh: "P4 量產期 (M22+)", en: "P4 Volume Production (M22+)" },
  ],
  rows: [
    [
      { zh: "AI 算力與儲存", en: "AI Compute & Storage" },
      { zh: "機房液冷規劃", en: "DC liquid-cooling planning" },
      { zh: "GB300 主交付", en: "GB300 NVL72 delivery" },
      { zh: "AI Fabric 聯調", en: "AI Fabric integration" },
      { zh: "持續優化", en: "Continuous optimization" },
    ],
    [
      { zh: "平台軟體（MES + AI）", en: "Platform Software (MES + AI)" },
      { zh: "授權規劃", en: "License planning" },
      { zh: "MES 上線", en: "MES go-live" },
      { zh: "模型訓練", en: "Model training" },
      { zh: "SLO 監控", en: "SLO monitoring" },
    ],
    [
      { zh: "高速網絡 Fabric", en: "High-Speed Network Fabric" },
      { zh: "基礎網絡鋪設", en: "Foundation network cabling" },
      { zh: "AI Fabric 部署", en: "AI Fabric deployment" },
      { zh: "全連通驗收", en: "Full-connectivity acceptance" },
      { zh: "持續維運", en: "Ongoing operations" },
    ],
    [
      { zh: "異地備援 DR", en: "Disaster Recovery (DR)" },
      { zh: "選址規劃", en: "DR site selection" },
      { zh: "備援建置", en: "DR infrastructure build" },
      { zh: "首輪演練", en: "First DR drill" },
      { zh: "季度演練", en: "Quarterly drills" },
    ],
    [
      { zh: "資訊安全 OT/IT", en: "IT/OT Security" },
      { zh: "合規底座設計", en: "Compliance baseline design" },
      { zh: "OT 安全整合", en: "OT security integration" },
      { zh: "SOC 上線", en: "SOC go-live" },
      { zh: "SOC 24×7", en: "SOC 24×7" },
    ],
    [
      { zh: "機房 · 液冷 · 供電", en: "Data Center · Liquid Cooling · Power" },
      { zh: "土建施工", en: "Civil works" },
      { zh: "液冷投產", en: "Liquid cooling commissioning" },
      { zh: "環境驗收", en: "Environment acceptance" },
      { zh: "常態維護", en: "Steady-state maintenance" },
    ],
  ],
};

/** The four delivery phases (P1–P4): the table columns after "類別". */
export const PHASES: I18n[] = WORKSTREAM_TABLE.columns.slice(1);

/** 治理與責任 — moved verbatim from the old about.ts §3. */
export const GOVERNANCE: DefItem[] = [
  {
    term: { zh: "RACI 責任矩陣", en: "RACI Accountability Matrix" },
    desc: {
      zh: "每個決策議題設定唯一的「Accountable」，避免責任模糊。所有重大決策均有書面 RACI 記錄，作為合約附件執行。",
      en: "Every decision issue has a single Accountable, eliminating ambiguity. All major decisions are documented in a written RACI executed as a contract exhibit.",
    },
    tag: { zh: "每議題唯一 A", en: "One A per issue" },
  },
  {
    term: { zh: "8 道 Gate 把關", en: "8-Gate Milestone Sign-off" },
    desc: {
      zh: "交付依八道 Gate 分階段推進；每道 Gate 提交驗收文件，確認後才進入下一階段。進度透明、全程可稽核。",
      en: "Delivery advances through eight Gates; each Gate requires acceptance documents and sign-off before the next phase begins. Fully transparent and auditable end to end.",
    },
    tag: { zh: "逐道驗收把關", en: "Gate-by-gate sign-off" },
  },
  {
    term: { zh: "風險三級升級", en: "Three-Tier Risk Escalation" },
    desc: {
      zh: "紅 / 黃 / 綠三級風險，週報更新；黃級 48hr 升級至項目委員會，紅級即時上報廠方決策者。升級路徑明訂於合約。",
      en: "Red / Yellow / Green risk tiers, updated weekly; Yellow escalates to the project committee within 48hr; Red reports immediately to the fab decision-maker. Escalation path written into the contract.",
    },
    tag: { zh: "紅 / 黃 / 綠", en: "Red / Yellow / Green" },
  },
  {
    term: { zh: "DR 季度演練", en: "Quarterly DR Drills" },
    desc: {
      zh: "每季執行 RTO / RPO 實測演練，結果存檔並列入下季 Review，確保 RTO ≤ 4hr 承諾有實測為憑。",
      en: "Every quarter we execute live RTO/RPO measurement drills. Results are archived and reviewed in the following quarter, ensuring the RTO ≤ 4hr commitment is backed by tested data.",
    },
    tag: { zh: "RTO ≤ 4hr 實測", en: "RTO ≤ 4hr tested" },
  },
];

export const RISKS: CardItem[] = [
  {
    title: { zh: "供應鏈風險", en: "Supply Chain Risk" },
    body: { zh: "鎖單 + 備份方案（HGX B300 擴容）", en: "Forward order lock + fallback (HGX B300 expansion)" },
    tag: { zh: "SUPPLY CHAIN", en: "SUPPLY CHAIN" },
  },
  {
    title: { zh: "匯率風險", en: "FX Risk" },
    body: { zh: "遠期合約鎖匯 · 彈性採購緩衝", en: "Forward FX lock · flexible-sourcing buffer" },
    tag: { zh: "FX RISK", en: "FX RISK" },
  },
  {
    title: { zh: "合規風險", en: "Compliance Risk" },
    body: { zh: "合規底座於裝機期第一階段 Gate 完成驗收", en: "Compliance baseline accepted at Installation Phase Gate 1" },
    tag: { zh: "COMPLIANCE", en: "COMPLIANCE" },
  },
  {
    title: { zh: "交期風險", en: "Schedule Risk" },
    body: { zh: "M1 啟動審批，並行施工 + 週進度里程碑", en: "Approval initiated M1; parallel construction with weekly milestone tracking" },
    tag: { zh: "SCHEDULE", en: "SCHEDULE" },
  },
  {
    title: { zh: "系統整合風險", en: "Integration Risk" },
    body: { zh: "接口凍結於建廠期 Gate 2，EAP 聯調 M5 啟動", en: "Interface freeze at Site Build Gate 2; EAP integration commences M5" },
    tag: { zh: "INTEGRATION", en: "INTEGRATION" },
  },
  {
    title: { zh: "人力風險", en: "Staffing Risk" },
    body: { zh: "關鍵崗位留任計畫 + 知識文件化", en: "Critical-role retention plan + knowledge documentation" },
    tag: { zh: "STAFFING", en: "STAFFING" },
  },
];

export const REPLICATION: { heading: I18n; kicker: string; figure: NonNullable<DetailSection["figure"]>; items: I18n[] } = {
  heading: { zh: "跨廠複製藍圖", en: "Cross-Fab Replication" },
  kicker: "// FIG.06 · CROSS-FAB REPLICATION",
  figure: {
    src: "/assets/methodology-digital-twin-web.mp4",
    poster: "/assets/images/methodology-digital-twin-poster.webp",
    alt: {
      zh: "Omniverse 數字孿生產線——線框與實體疊合的跨廠複製視覺論證",
      en: "Omniverse digital-twin line — wireframe-over-solid, the visual argument for cross-fab replication",
    },
  },
  items: [
    { zh: "六層架構設計文件與 BOM", en: "Six-layer architecture docs & BOM" },
    { zh: "MES FAB300 設定基線（7 模組）", en: "MES FAB300 configuration baseline (7 modules)" },
    { zh: "8 大工藝設備 AI 模型基線（數字孿生／物理仿真／良率與 FDC）", en: "AI baselines for all 8 process tool classes (digital twin / physics simulation / yield and FDC)" },
    { zh: "OT 安全 Zone/Conduit 策略", en: "OT security Zone/Conduit policy" },
    { zh: "DR 演練腳本與驗收標準", en: "DR drill scripts & acceptance criteria" },
  ],
};

export const slideDetail: SlideDetail = {
  slug: "delivery",
  lede: {
    zh: "以高量產 MES 平台（FAB300）為核心、NVIDIA GB300 NVL72 AI Fabric 為算力底座——六層 IT/OT+AI 整合參考方法論，端到端交付，100% 歸檔。",
    en: "Built on the high-volume MES platform (FAB300) and NVIDIA GB300 NVL72 AI Fabric — a six-layer IT/OT+AI reference methodology, end-to-end delivery, 100% archived.",
  },
  sections: [
    {
      heading: { zh: "六大交付工作流 × 四階段", en: "Six Delivery Workstreams × Four Phases" },
      kicker: "// FIG.02 · DELIVERY SCOPE MATRIX",
      block: WORKSTREAM_TABLE,
    },
    {
      heading: { zh: "治理與責任", en: "Governance & Accountability" },
      kicker: "// 03 · GOVERNANCE & ACCOUNTABILITY",
      figure: {
        src: "/assets/images/about-gate-timeline.webp",
        alt: { zh: "八道交付 Gate 里程碑時間軸與責任歸屬示意", en: "Eight delivery-gate milestone timeline with accountability bands" },
      },
      block: { kind: "defs", items: GOVERNANCE },
    },
    {
      heading: { zh: "風險與合規", en: "Risk & Compliance" },
      kicker: "// FIG.05 · RISK & COMPLIANCE",
      block: { kind: "cards", items: RISKS },
    },
    {
      heading: REPLICATION.heading,
      kicker: REPLICATION.kicker,
      figure: REPLICATION.figure,
      block: { kind: "list", items: REPLICATION.items },
    },
  ],
};
