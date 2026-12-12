/**
 * Generates the logo assets from media-src/logo.png (spec §4.5). Re-runnable.
 *   - public/assets/images/logo-metal.webp  transparent metal mark (white keyed out)
 *   - src/components/brand/LogoMark.tsx     flat single-colour SVG (potrace)
 *   - src/app/icon.png                      favicon (flat mark in color.gold)
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import potrace from "potrace";
import { color } from "../src/theme.ts";

const root = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url));

/** Mark bounding box in the 1024x1024 source: gold pixels above the water line (y~537). */
const MARK = { left: 139, top: 243, width: 753, height: 294 };
/** Gold pixel test used for the flat mask. */
const isGold = (r: number, _g: number, b: number) => r - b > 40 && r > 120;
/** Alpha below this (0-1) is background noise of the off-white source, not mark. */
const ALPHA_FLOOR = 0.06;
/** Boost so pale highlights stay opaque on the dark site background (white-keyed alpha would make them see-through). */
const ALPHA_GAIN = 1.8;
/** Flat mask: any pixel at least this far from white (0-1) counts as mark, so pale highlights do not punch holes. */
const MASK_DIST = 0.16;
/** Morphological close radius (px) that fills streaks and the notch at the centre of the X. */
const CLOSE_RADIUS = 4;
/** Gaussian sigma (px) used to smooth the mask edges before tracing. */
const SMOOTH_SIGMA = 3;

const { data, info } = await sharp(root("media-src/logo.png"))
  .extract(MARK)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height } = info;

// 1. Transparent metal WebP: colour-to-alpha keyed on white.
const rgba = Buffer.alloc(width * height * 4);
for (let p = 0; p < width * height; p++) {
  const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
  let a = Math.max(255 - r, 255 - g, 255 - b) / 255;
  a = a <= ALPHA_FLOOR ? 0 : Math.min(1, ((a - ALPHA_FLOOR) / (1 - ALPHA_FLOOR)) * ALPHA_GAIN);
  rgba[p * 4 + 3] = Math.round(a * 255);
  for (let c = 0; c < 3; c++) {
    const v = data[p * 3 + c];
    rgba[p * 4 + c] = a > 0 ? Math.min(255, Math.max(0, Math.round((v - 255 * (1 - a)) / a))) : 0;
  }
}
await sharp(rgba, { raw: { width, height, channels: 4 } })
  .resize({ width: 640 })
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile(root("public/assets/images/logo-metal.webp"));

// 2. Flat SVG path: the letters are fully solid. Foreground mask (padded with background so the
//    mark touching the crop edge behaves like free space) -> close small gaps (dilate then erode)
//    -> fill enclosed holes -> crop back -> smooth edges (blur + threshold) -> potrace.
const PAD = 24;
const pw = width + 2 * PAD;
const ph = height + 2 * PAD;
const fg = new Uint8Array(pw * ph);
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) {
    const p = y * width + x;
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    const dist = Math.max(255 - r, 255 - g, 255 - b) / 255;
    fg[(y + PAD) * pw + x + PAD] = isGold(r, g, b) || dist > MASK_DIST ? 255 : 0;
  }
/** Separable square max (dilate) or min (erode) filter, radius r, on a pw x ph 0/255 mask. */
function morph(src: Uint8Array, r: number, pick: (a: number, b: number) => number): Uint8Array {
  const tmp = new Uint8Array(src.length);
  const out = new Uint8Array(src.length);
  const init = pick === Math.max ? 0 : 255;
  for (let y = 0; y < ph; y++)
    for (let x = 0; x < pw; x++) {
      let v = init;
      for (let k = Math.max(0, x - r); k <= Math.min(pw - 1, x + r); k++) v = pick(v, src[y * pw + k]);
      tmp[y * pw + x] = v;
    }
  for (let y = 0; y < ph; y++)
    for (let x = 0; x < pw; x++) {
      let v = init;
      for (let k = Math.max(0, y - r); k <= Math.min(ph - 1, y + r); k++) v = pick(v, tmp[k * pw + x]);
      out[y * pw + x] = v;
    }
  return out;
}
const closed = morph(morph(fg, CLOSE_RADIUS, Math.max), CLOSE_RADIUS, Math.min);
// Fill holes: flood the background from the border; whatever it cannot reach is interior.
const outside = new Uint8Array(pw * ph);
const stack: number[] = [0];
outside[0] = 1;
while (stack.length) {
  const p = stack.pop()!;
  const x = p % pw, y = (p - x) / pw;
  for (const q of [x > 0 ? p - 1 : -1, x < pw - 1 ? p + 1 : -1, y > 0 ? p - pw : -1, y < ph - 1 ? p + pw : -1]) {
    if (q >= 0 && closed[q] < 128 && !outside[q]) {
      outside[q] = 1;
      stack.push(q);
    }
  }
}
const solid = Buffer.alloc(width * height);
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) solid[y * width + x] = outside[(y + PAD) * pw + x + PAD] ? 255 : 0; // potrace: black = mark
const maskPng = await sharp(solid, { raw: { width, height, channels: 1 } })
  .blur(SMOOTH_SIGMA)
  .threshold(128)
  .png()
  .toBuffer();
const svg = await new Promise<string>((resolve, reject) =>
  potrace.trace(maskPng, { threshold: 128, turdSize: 200, optTolerance: 0.4 }, (err: Error | null, out: string) =>
    err ? reject(err) : resolve(out),
  ),
);
const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
const pathD = /<path[^>]* d="([^"]+)"/.exec(svg)?.[1];
if (!viewBox || !pathD) throw new Error("potrace output missing viewBox or path");

writeFileSync(
  root("src/components/brand/LogoMark.tsx"),
  `import type { SVGProps } from "react";

/** Flat single-colour logo mark (spec §4.5). Coloured via currentColor (use text-gold). Generated by scripts/make-logo.mts. */
export function LogoMark({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox="${viewBox}" fill="currentColor" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} focusable="false" {...props}>
      {title && <title>{title}</title>}
      <path d="${pathD}" />
    </svg>
  );
}
`,
);

// 3. Favicon: same path in color.gold, 512x512 transparent, 8% margin.
const SIZE = 512;
const inner = Math.round(SIZE * 0.84);
const [, , vw, vh] = viewBox.split(/\s+/).map(Number);
const scale = Math.min(inner / vw, inner / vh);
const tx = (SIZE - vw * scale) / 2;
const ty = (SIZE - vh * scale) / 2;
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><g transform="translate(${tx} ${ty}) scale(${scale})"><path fill="${color.gold}" d="${pathD}"/></g></svg>`;
await sharp(Buffer.from(iconSvg)).png().toFile(root("src/app/icon.png"));

console.log("MARK", MARK, "viewBox", viewBox);
