import { chromium, type Browser } from "playwright-core";
import { color, hexToRgb } from "../../src/theme.ts";

export const ROUTES = ["/", "/present/", "/careers/"] as const;
export const ORIGIN = "http://localhost:4173";
/** Software WebGL2 for headless Chrome (plan §4 R3). */
export const GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

/** Installed Google Chrome: the user's own locally, the preinstalled one on ubuntu-latest. No browser download (plan §4 D3). */
export const launch = (): Promise<Browser> => chromium.launch({ channel: "chrome", args: GL_ARGS });

export function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? (process.argv[i + 1] ?? fallback) : fallback;
}

/** Computed-style strings → token names, e.g. "rgb(236, 238, 243)" → "text". */
export function tokenTable(): Record<string, string> {
  const table: Record<string, string> = {};
  for (const [name, value] of Object.entries(color)) {
    if (value.startsWith("#")) table[`rgb(${hexToRgb(value).join(", ")})`] = name;
    else table[value] = name; // panel-90 is already "rgba(5, 7, 15, 0.9)"
  }
  return table;
}

/**
 * Allowed token combinations (DESIGN §2, spec §4.1.1): which foreground tokens may sit on which backgrounds at all
 * (gold on 4 backgrounds only, no text-3 on panel-90 …). This does NOT measure contrast — audit's [contrast] does that
 * from the rendered colours.
 */
export const ALLOWED: Record<string, string[]> = {
  text: ["bg", "surface-1", "surface-2", "gold-tint", "panel-90"],
  "text-2": ["bg", "surface-1", "surface-2", "gold-tint", "panel-90"],
  "text-3": ["bg", "surface-1", "surface-2", "gold-tint"],
  gold: ["bg", "surface-1", "surface-2", "gold-tint"],
  cyan: ["bg", "surface-1", "surface-2", "gold-tint"],
  "gold-ink": ["gold"],
};
