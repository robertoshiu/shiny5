import type { SVGProps } from "react";

/** Diffusion & thermal: vertical furnace tube, wafer boat inside, heat on both sides (spec §5.6). */
export function Diffusion(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M40 105V39a20 20 0 0 1 40 0v66" />
      <path d="M32 105h56" />
      <path d="M50 41v56M70 41v56M44 97h32M60 97v8" />
      <path d="M46 45h28M46 51h28M46 57h28M46 63h28M46 69h28M46 75h28M46 81h28M46 87h28M46 93h28" />
      <path d="M26 43q-6 3.5 0 7t0 7t0 7t0 7t0 7t0 7t0 7t0 7" />
      <path d="M94 43q6 3.5 0 7t0 7t0 7t0 7t0 7t0 7t0 7t0 7" />
    </svg>
  );
}
