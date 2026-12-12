import type { SVGProps } from "react";

/** Thin-film deposition: showerhead, precursor falling onto the wafer, two film layers (spec §5.6). */
export function Deposition(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M60 15v10" />
      <rect x="26" y="25" width="68" height="6" rx="1" />
      <path d="M32 35v3M40 35v3M48 35v3M56 35v3M64 35v3M72 35v3M80 35v3M88 35v3" />
      <path d="M34.8 49a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M50.8 49a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M66.8 49a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M82.8 49a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0" />
      <path d="M42.8 60a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M58.8 60a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M74.8 60a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0" />
      <path d="M34.8 71a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M50.8 71a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M66.8 71a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M82.8 71a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0" />
      <path d="M26 89v-8a2 2 0 0 1 2-2h64a2 2 0 0 1 2 2v8M26 83h68" />
      <rect x="26" y="87" width="68" height="10" rx="2" />
      <path d="M34 97v8h52v-8" />
    </svg>
  );
}
