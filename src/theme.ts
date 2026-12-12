/**
 * Design tokens: the single source of truth (spec §7.3, DESIGN.md §2–§5).
 * - CSS: scripts/gen-theme.mts writes src/app/theme.css (Tailwind v4 @theme) from this file.
 *   Never edit theme.css by hand.
 * - WebGL / canvas: import { color } from "@/theme".
 * Keep this file dependency-free: Node scripts import it directly via type stripping.
 */

export const color = {
  bg: "#05070F",
  "surface-1": "#0C0F18",
  "surface-2": "#131826",
  "panel-90": "rgba(5, 7, 15, 0.9)",
  line: "#222838",
  "line-strong": "#3A4256",
  text: "#ECEEF3",
  "text-2": "#A7ADBB",
  "text-3": "#7D8497",
  gold: "#E9C46A",
  "gold-ink": "#1C1606",
  "gold-tint": "#1A1710",
  "gold-line": "#4A3F1E",
  cyan: "#6CC5D9",
} as const;

export type ColorToken = keyof typeof color;

/**
 * Font stacks (spec §4.2). next/font exposes its hashed family names through these
 * CSS variables, which layout.tsx sets on <html>. Latin → IBM Plex, CJK → Noto Sans TC.
 */
export const font = {
  sans: "var(--font-plex-sans), var(--font-noto-tc), system-ui, sans-serif",
  mono: "var(--font-plex-mono), monospace",
} as const;

export interface TextStyle {
  /** px */
  size: number;
  lineHeight: number;
  weight: 400 | 500 | 600 | 700;
  letterSpacing?: string;
}

/** Type scale (spec §4.3). `-m` = mobile (< md); the plain name is the ≥ md size. */
export const text = {
  display: { size: 56, lineHeight: 1.3, weight: 700, letterSpacing: "0.02em" },
  "display-m": { size: 32, lineHeight: 1.3, weight: 700, letterSpacing: "0.02em" },
  h2: { size: 36, lineHeight: 1.35, weight: 700 },
  "h2-m": { size: 26, lineHeight: 1.35, weight: 700 },
  h3: { size: 22, lineHeight: 1.4, weight: 700 },
  "h3-m": { size: 20, lineHeight: 1.4, weight: 700 },
  body: { size: 17, lineHeight: 1.8, weight: 400 },
  "body-m": { size: 16, lineHeight: 1.8, weight: 400 },
  small: { size: 14, lineHeight: 1.7, weight: 400 },
  caption: { size: 12, lineHeight: 1.6, weight: 400 },
  kicker: { size: 12, lineHeight: 1.4, weight: 500, letterSpacing: "0.14em" },
  "kicker-m": { size: 11, lineHeight: 1.4, weight: 500, letterSpacing: "0.12em" },
  stat: { size: 36, lineHeight: 1.1, weight: 600 },
  "stat-m": { size: 28, lineHeight: 1.1, weight: 600 },
  button: { size: 15, lineHeight: 1, weight: 400 },
} as const satisfies Record<string, TextStyle>;

/** Breakpoints in px (spec §5.7): mobile < md(768) ≤ tablet < lg(1200) ≤ desktop. */
export const breakpoint = { md: 768, lg: 1200 } as const;

/** Max widths (spec §4.4): content column 1200 px; CJK line length 36em. */
export const container = { content: "75rem", measure: "36em" } as const;

/** Corner radius in px (spec §4.4). */
export const radius = 4;

/** Allowed spacing steps in px (spec §4.4) = Tailwind p-1/2/3/4/6/8/12/16/24 on the default 4 px --spacing. */
export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;

/** "#RRGGBB" → [r, g, b] in 0–255. */
export function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** A token colour at a given alpha, as a CSS colour string (canvas 2D, inline styles). */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
