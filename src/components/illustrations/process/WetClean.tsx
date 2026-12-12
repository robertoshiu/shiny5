import type { SVGProps } from "react";

/** Wet clean: immersion tank, liquid surface, upright wafer cassette, droplets (spec §5.6). */
export function WetClean(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M18 37v64a4 4 0 0 0 4 4h76a4 4 0 0 0 4-4V37" />
      <path d="M18 49q3.5-6 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0" />
      <path d="M30 67v30h60V67" />
      <path d="M36 61v32M44 61v32M52 61v32M60 61v32M68 61v32M76 61v32M84 61v32" />
      <path d="M52 17c0 0-3.5 4.2-3.5 7a3.5 3.5 0 0 0 7 0c0-2.8-3.5-7-3.5-7z" />
      <path d="M68 25c0 0-3.5 4.2-3.5 7a3.5 3.5 0 0 0 7 0c0-2.8-3.5-7-3.5-7z" />
    </svg>
  );
}
