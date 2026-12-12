import type { SVGProps } from "react";

/** Lithography: light source → reticle → projection lens stack → light cone onto the wafer on its stage (spec §5.6). */
export function Lithography(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M44 15h32" />
      <path d="M48 19v12M60 19v12M72 19v12M48 40v5M60 40v5M72 40v5" />
      <rect x="34" y="33" width="52" height="5" rx="1" />
      <path d="M38 47h44l-10 30H48z" />
      <ellipse cx="60" cy="56" rx="17" ry="3" />
      <ellipse cx="60" cy="67" rx="12" ry="2.5" />
      <path d="M54 77l4 10M66 77l-4 10" />
      <rect x="26" y="87" width="68" height="10" rx="2" />
      <path d="M34 97v8h52v-8" />
    </svg>
  );
}
