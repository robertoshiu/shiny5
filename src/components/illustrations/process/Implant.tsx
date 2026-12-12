import type { SVGProps } from "react";

/** Ion implantation: beam bent through the analyzer, angled onto the wafer, dopants inside the wafer section (spec §5.6). */
export function Implant(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M14 19h11.6a28 28 0 0 1 26.31 18.42L68.5 83" />
      <path d="M14 27h11.6a20 20 0 0 1 18.79 13.16L60 83" />
      <path d="M14 35h11.6a12 12 0 0 1 11.28 7.9L51.5 83" />
      <path d="M69.8 78.17 68.5 83l-4.1-2.87M61.3 78.17 60 83l-4.1-2.87M52.8 78.17 51.5 83l-4.1-2.87" />
      <rect x="26" y="87" width="68" height="10" rx="2" />
      <path d="M42.8 92a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M50.8 92a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M58.8 92a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M66.8 92a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M74.8 92a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0" />
      <path d="M34 97v8h52v-8" />
    </svg>
  );
}
