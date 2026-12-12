import type { SVGProps } from "react";

/** Etch: plasma chamber, plasma above the wafer, trenches cut into the wafer section (spec §5.6). */
export function Etch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <rect x="18" y="23" width="84" height="82" rx="4" />
      <path d="M60 15v8" />
      <path d="M32 49q3.5-6 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0" />
      <path d="M32 61q3.5-6 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0" />
      <path d="M32 73q3.5-6 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0" />
      <path d="M28 87h15v5h6v-5h8v5h6v-5h8v5h6v-5h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H28a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z" />
      <path d="M34 97v8M86 97v8" />
    </svg>
  );
}
