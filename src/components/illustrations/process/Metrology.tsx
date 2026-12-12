import type { SVGProps } from "react";

/** Metrology & inspection: objective lens above a wafer with its die grid and a crosshair (spec §5.6). */
export function Metrology(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      <path d="M50 15h20v16l-5 10H55l-5-10z" />
      <path d="M50 23h20" />
      <path d="M62.5 104.89A28 28 0 1 0 57.5 104.89L60 102.4z" />
      <path d="M53 49.9v54.2M67 49.9v54.2M39 58.5v37M81 58.5v37M32.9 70h54.2M32.9 84h54.2M41.5 56h37M41.5 98h37" />
      <circle cx="60" cy="77" r="4.5" />
      <path d="M60 71v3M60 80v3M54 77h3M63 77h3" />
    </svg>
  );
}
