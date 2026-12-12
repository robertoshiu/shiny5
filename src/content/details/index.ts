import type { SlideDetail } from "../detailTypes";
import type { SectionId } from "../sections";
import { slideDetail as architecture } from "./architecture";
import { slideDetail as process } from "./process";
import { slideDetail as outcomes } from "./outcomes";
import { slideDetail as delivery } from "./delivery";
import { slideDetail as technology } from "./technology";
import { slideDetail as contact } from "./contact";

/** /present "近觀" panels keyed by section. Slide 1 (hero) has none (spec §7.4). */
export const DETAILS: Partial<Record<SectionId, SlideDetail>> = { architecture, process, outcomes, delivery, technology, contact };
