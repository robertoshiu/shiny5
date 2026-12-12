// Verifies the spec §4.1.1 contrast table from src/theme.ts:
// WCAG 2.x relative luminance, ratios TRUNCATED to 2 decimals, panel-90 composited over pure white (worst case).
import { color, hexToRgb } from "../src/theme.ts";

type RGB = [number, number, number];
type Token = keyof typeof color;

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: RGB, b: RGB) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const trunc = (v: number) => Math.floor(v * 100) / 100;

function panelOverWhite(): RGB {
  const m = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(color["panel-90"]);
  if (!m) throw new Error("panel-90 must be written as rgba(r, g, b, a)");
  const a = Number(m[4]);
  return [1, 2, 3].map((i) => Math.round(Number(m[i]) * a + 255 * (1 - a))) as RGB;
}

const BACKGROUNDS: Record<string, RGB> = {
  bg: hexToRgb(color.bg),
  "surface-1": hexToRgb(color["surface-1"]),
  "surface-2": hexToRgb(color["surface-2"]),
  "gold-tint": hexToRgb(color["gold-tint"]),
  "panel-90": panelOverWhite(),
};

// [foreground, background, value in spec §4.1.1, allowed by DESIGN.md?]
const TABLE: [Token, string, number, boolean][] = [
  ["text", "bg", 17.33, true], ["text", "surface-1", 16.48, true], ["text", "surface-2", 15.24, true],
  ["text", "gold-tint", 15.4, true], ["text", "panel-90", 14.01, true],
  ["text-2", "bg", 8.94, true], ["text-2", "surface-1", 8.51, true], ["text-2", "surface-2", 7.87, true],
  ["text-2", "gold-tint", 7.95, true], ["text-2", "panel-90", 7.23, true],
  ["text-3", "bg", 5.38, true], ["text-3", "surface-1", 5.12, true], ["text-3", "surface-2", 4.73, true],
  ["text-3", "gold-tint", 4.78, true], ["text-3", "panel-90", 4.35, false],
  ["gold", "bg", 12.04, true], ["gold", "surface-1", 11.45, true], ["gold", "surface-2", 10.59, true],
  ["gold", "gold-tint", 10.7, true],
  ["cyan", "bg", 10.18, true], ["cyan", "surface-1", 9.68, true], ["cyan", "surface-2", 8.95, true],
  ["cyan", "gold-tint", 9.05, true],
];

let failed = 0;
for (const [fg, bg, expected, allowed] of TABLE) {
  const got = trunc(ratio(hexToRgb(color[fg]), BACKGROUNDS[bg]));
  if (got !== expected) {
    console.error(`✗ ${fg} on ${bg}: ${got} (spec §4.1.1 says ${expected})`);
    failed++;
  }
  if (allowed && got < 4.5) {
    console.error(`✗ ${fg} on ${bg}: ${got} < 4.5`);
    failed++;
  }
}
const ink = trunc(ratio(hexToRgb(color["gold-ink"]), hexToRgb(color.gold)));
if (ink !== 10.77) {
  console.error(`✗ gold-ink on gold: ${ink} (spec says 10.77)`);
  failed++;
}
if (failed) process.exit(1);
console.log(`✓ contrast: ${TABLE.length + 1} pairs match spec §4.1.1`);
