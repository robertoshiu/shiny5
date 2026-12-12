import type { ComponentType, SVGProps } from "react";
import type { ProcessId } from "@/content/process";
import { Cmp } from "./Cmp";
import { Deposition } from "./Deposition";
import { Diffusion } from "./Diffusion";
import { Etch } from "./Etch";
import { Implant } from "./Implant";
import { Lithography } from "./Lithography";
import { Metrology } from "./Metrology";
import { WetClean } from "./WetClean";

export const PROCESS_ART: Record<ProcessId, ComponentType<SVGProps<SVGSVGElement>>> = {
  lithography: Lithography, etch: Etch, deposition: Deposition, diffusion: Diffusion,
  implant: Implant, cmp: Cmp, wetClean: WetClean, metrology: Metrology,
};
