import type { SlideDetail } from "../detailTypes";
import { ARCHITECTURE_LEDE } from "../architecture";
import { SECTION_BY_ID } from "../sections";

export const slideDetail: SlideDetail = {
  slug: "architecture",
  lede: ARCHITECTURE_LEDE,
  sections: [
    {
      heading: SECTION_BY_ID.architecture.title,
      block: { kind: "component", id: "architecture" },
    },
  ],
};
