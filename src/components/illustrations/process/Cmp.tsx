import type { SVGProps } from "react";

/** CMP: rotating platen with pad, carrier head on the pad, slurry drop, rotation arrow (spec §5.6). */
export function Cmp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <ellipse cx="60" cy="75" rx="44" ry="13" />
      <path d="M16 75v7a44 13 0 0 0 88 0v-7" />
      <path d="M60 95v10" />
      <ellipse cx="72" cy="69" rx="14" ry="4" />
      <path d="M58 69v8a14 4 0 0 0 28 0v-8" />
      <path d="M72 69V27" />
      <path d="M16 37h16a4 4 0 0 1 4 4v4" />
      <path d="M36 50c0 0-3.5 4.2-3.5 7a3.5 3.5 0 0 0 7 0c0-2.8-3.5-7-3.5-7z" />
      <path d="M49.74 66.67A30 8.86 0 0 0 49.74 83.33" />
      <path d="M45.97 80.04 49.74 83.33l-4.38 2.41" />
    </svg>
  );
}
