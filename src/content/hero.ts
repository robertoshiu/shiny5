import type { I18n } from "./detailTypes";

export const HERO: { headline: I18n; subtitle: I18n; positioning: I18n[] } = {
  headline: { zh: "把設備數據，鍛造成可決策的智能。", en: "Forge equipment data into actionable decisions." },
  // = the old deck slide 1 description / English variant (home card copy), verbatim.
  subtitle: {
    zh: "8 大工藝機台逐台整合最前沿 AI — 數字孿生、物理仿真與生成式模型全數上線；從設備訊號、AI 決策閉環到跨區域異地備援，顯藝科技為您的晶圓廠交付並承擔 IT/OT+AI 全棧的建置、整合與維運責任，完整六層技術堆疊 100% 歸檔回您。",
    en: "Eight process tool types, every one integrating frontier AI — digital twins, physics simulation, generative models. From equipment signals to AI decision loops to cross-region disaster recovery, ShinyLogic delivers and owns the full IT/OT+AI stack build, integration, and operations for your fab. Complete six-layer stack, 100% archived back to you.",
  },
  // = about §1 list, verbatim.
  positioning: [
    { zh: "IT/OT+AI 全棧整合", en: "IT/OT+AI Full-Stack Integration" },
    { zh: "範圍界定的 SLA 交付", en: "Scope-bounded SLA delivery" },
    { zh: "100% 歸檔跨廠範本", en: "100%-archived cross-fab template" },
    { zh: "HVM 高量產", en: "HVM Scale" },
  ],
};
