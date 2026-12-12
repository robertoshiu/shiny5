// Renders the live hero once and saves it as the static fallback (spec §5.4). Re-run when the model or camera changes.
// Precondition: `npm run build` (no basePath).
import sharp from "sharp";
import type { Browser } from "playwright-core";
import { serveOut } from "./verify/serve.mts";
import { launch } from "./verify/lib.mts";

const server = await serveOut({ port: 4180 });
let browser: Browser | undefined;
try {
  browser = await launch(); // system Chrome (channel "chrome"), software WebGL args
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
  await page.goto("http://localhost:4180/");
  await page.waitForSelector('[data-hero-visual][data-mode="live"]', { timeout: 90_000 });
  await page.waitForTimeout(3500); // reveal tween: 1.8 s + 0.12 s per model entry
  const png = await page.locator("[data-hero-visual] canvas").screenshot();
  await sharp(png).resize(800, 800, { fit: "contain" }).webp({ quality: 85 }).toFile("public/assets/images/hero-still.webp");
} finally {
  await browser?.close().catch(() => {});
  server.close();
}
console.log("✓ public/assets/images/hero-still.webp");
