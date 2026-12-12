import type { SlideDetail } from "../detailTypes";
import { ARCHITECTURE_LEDE, LAYERS, MODULES } from "../architecture";

// T21 replaces both blocks with { kind: "component", id: "architecture" }.
export const slideDetail: SlideDetail = {
  slug: "architecture",
  lede: ARCHITECTURE_LEDE,
  sections: [
    {
      heading: { zh: "六層架構解決框架", en: "Six-Layer Solution Framework" },
      kicker: "// SOL.02 · SOLUTION FRAMEWORK",
      block: {
        kind: "defs",
        items: LAYERS.map((l) => ({ term: l.name, desc: { zh: l.pain.zh + l.approach.zh, en: `${l.pain.en} ${l.approach.en}` }, tag: l.tag })),
      },
    },
    {
      heading: { zh: "六大解決方案", en: "Six Solution Blocks" },
      kicker: "// SOL.03 · SOLUTION BLOCKS",
      figure: {
        src: "/assets/images/solutions-cvd-chamber.webp",
        alt: { zh: "薄膜 CVD 製程腔體工程剖視，300mm 晶圓置於加熱基座", en: "Engineering cutaway of a thin-film CVD chamber with a 300mm wafer on the heated pedestal" },
      },
      block: { kind: "cards", items: MODULES.map((m) => ({ title: m.name, body: m.body, tag: m.tag })) },
    },
  ],
};
