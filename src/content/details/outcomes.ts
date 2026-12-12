import type { SlideDetail } from "../detailTypes";
import { STAT_GROUPS } from "../stats";

export const slideDetail: SlideDetail = {
  slug: "outcomes",
  sections: [
    {
      heading: { zh: "成果與承諾", en: "Outcomes & SLA" },
      kicker: "// SOL.04 · OUTCOMES & SLA",
      figure: {
        src: "/assets/images/solutions-uniformity-ab.webp",
        alt: { zh: "導入 AI 製程控制前後的 300mm 晶圓膜厚均勻性對比熱圖", en: "300mm wafer film-thickness uniformity heatmaps before and after AI process control" },
      },
      block: { kind: "stats", ids: STAT_GROUPS.outcomes },
    },
  ],
};
