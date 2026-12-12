import type { SlideDetail } from "../detailTypes";
import { PROCESSES } from "../process";

// T21 replaces the block with { kind: "component", id: "process" }.
export const slideDetail: SlideDetail = {
  slug: "process",
  sections: [
    {
      heading: { zh: "8 大工藝設備 × 前沿 AI 對標", en: "Eight Process Tools × Frontier AI" },
      kicker: "// SOL.05 · TOOL × AI MATRIX",
      figure: {
        src: "/assets/images/solutions-ai-matrix.webp",
        alt: { zh: "8 大工藝設備 × AI 對標矩陣示意底版", en: "Eight process tools × AI matrix plate" },
      },
      block: { kind: "cards", items: PROCESSES.map(({ title, body, tag }) => ({ title, body, tag })) },
    },
  ],
};
