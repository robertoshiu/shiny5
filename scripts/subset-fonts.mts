// Spec §4.2.1: one character list (every non-ASCII code point in src/**/*.ts(x): content, UI strings, route metadata)
// drives both the missing-glyph check and the subset. Missing CJK glyph, or a weight over 200 KB, → exit 1 and that weight
// is not written (spec §10.10; stricter than §4.2.1's 250 KB warning, decided in the 2026-12-12 review, plan §4 D16).
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import { create } from "fontkit";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FONTS = [
  { src: "media-src/fonts/NotoSansTC-Regular.otf", out: "src/fonts/generated/NotoSansTC-400.woff2" },
  { src: "media-src/fonts/NotoSansTC-Bold.otf", out: "src/fonts/generated/NotoSansTC-700.woff2" },
];
// Checked ranges only (spec §4.2.1). Other symbols (✕ ⁻ ⁵ …) fall back to IBM Plex / system fonts.
const CJK = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/u;
const MAX_BYTES = 200 * 1024;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (extname(full) === ".ts" || extname(full) === ".tsx") out.push(full);
  }
  return out;
}

const chars = new Set<string>();
for (const file of walk(join(ROOT, "src"))) {
  for (const ch of readFileSync(file, "utf8")) if (ch.codePointAt(0)! > 0x7f) chars.add(ch);
}
const text = [...chars].sort().join("");
const cjkCount = [...chars].filter((c) => CJK.test(c)).length;

let failed = false;
for (const f of FONTS) {
  const source = readFileSync(join(ROOT, f.src));
  const font = create(source) as { hasGlyphForCodePoint(cp: number): boolean };
  const missing = [...chars].filter((c) => CJK.test(c) && !font.hasGlyphForCodePoint(c.codePointAt(0)!));
  if (missing.length) {
    console.error(`✗ ${f.src} lacks ${missing.length} CJK glyph(s): ${missing.join(" ")}`);
    failed = true;
    continue;
  }
  const woff2 = await subsetFont(source, text, { targetFormat: "woff2" });
  const kb = (woff2.length / 1024).toFixed(1);
  if (woff2.length > MAX_BYTES) {
    console.error(`✗ ${f.out}: ${kb} KB exceeds the 200 KB limit (spec §10.10)`);
    failed = true;
    continue;
  }
  const target = join(ROOT, f.out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, woff2);
  console.log(`✓ ${f.out}: ${kb} KB (${chars.size} code points, ${cjkCount} CJK)`);
}
if (failed) process.exit(1);
