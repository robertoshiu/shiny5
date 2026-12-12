// Spec §10.12: every route and asset must answer 200 under the given basePath.
// Usage: node scripts/verify/crawl.mts [--base /shiny5]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { serveOut } from "./serve.mts";
import { ORIGIN, ROUTES, arg, launch } from "./lib.mts";

const base = arg("base", "");
const bad: string[] = [];
let requests = 0;

const htmlFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith(".html") ? [p] : [];
  });

const server = await serveOut({ basePath: base });
try {
  // 1. Static scan: every in-site URL referenced from the exported HTML.
  const urls = new Set<string>();
  const attr = /\b(?:href|src|srcset|poster)="([^"]*)"/g;
  for (const file of htmlFiles("out")) {
    for (const [, value] of readFileSync(file, "utf8").matchAll(attr)) {
      for (const part of value.split(",")) {
        const u = part.trim().split(/\s+/)[0].split(/[?#]/)[0];
        if (u.startsWith(`${base}/`) && !u.startsWith("//")) urls.add(u);
      }
    }
  }
  for (const u of urls) {
    requests++;
    const res = await fetch(`${ORIGIN}${u}`, { redirect: "manual" });
    if (res.status !== 200) bad.push(`${res.status} ${u} (static scan)`);
  }

  // 2. Dynamic crawl: whatever the browser actually requests.
  const browser = await launch();
  try {
    for (const route of ROUTES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      page.on("response", (r) => { requests++; if (r.status() >= 400) bad.push(`${r.status()} ${r.url()} (${route})`); });
      // ERR_ABORTED is the browser cancelling its own request (navigation, media range), not a failed asset.
      page.on("requestfailed", (r) => { if (r.failure()?.errorText !== "net::ERR_ABORTED") bad.push(`FAILED ${r.url()} ${r.failure()?.errorText} (${route})`); });
      // An empty 404 body makes Chrome fail the navigation itself; the response listener has already recorded it.
      const loaded = await page.goto(`${ORIGIN}${base}${route}`, { waitUntil: "networkidle" }).then(() => true, (e: Error) => { bad.push(`LOAD ${route}: ${e.message.split("\n")[0]}`); return false; });
      if (!loaded) { await page.close(); continue; }
      if (route === "/present/") {
        const enter = page.locator("[data-present-enter]");
        // Skip only when the enter button does not exist at all; once it exists, failing to enable is a failure.
        const exists = await enter.waitFor({ state: "attached", timeout: 3000 }).then(() => true, () => false);
        if (!exists) {
          console.log(`[skip] present walk-through (no [data-present-enter]; expected until T23)`);
        } else {
          await page.locator("[data-present-enter]:not([disabled])").waitFor({ timeout: 15000 })
            .catch(() => { throw new Error("[data-present-enter] never became enabled"); });
          await enter.click();
          // The return control must resolve to the site root under this basePath.
          const returnHref = await page.locator("a[aria-label='Return to ShinyLogic']").evaluate((a) => (a as HTMLAnchorElement).href);
          if (returnHref !== `${ORIGIN}${base}/`) bad.push(`return link href ${returnHref}, want ${ORIGIN}${base}/ (${route})`);
          for (let i = 0; i < 7; i++) {
            const inspect = page.locator("[data-present-inspect]");
            // The HUD hides after 3 s idle (spec §7.6): wake it with pointer activity before interacting.
            await page.mouse.move(300 + i * 20, 300);
            await page.mouse.move(500, 400 + i * 10);
            if (await inspect.count()) {
              await inspect.first().click();
              await page.waitForTimeout(1500);
              await page.keyboard.press("Escape");
            }
            await page.keyboard.press("ArrowRight");
            await page.waitForTimeout(3500);
          }
          await page.waitForLoadState("networkidle");
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}

if (bad.length) {
  const unique = new Set(bad);
  for (const b of unique) console.log(`✗ ${b}`);
  console.log(`crawl ${base || "(no basePath)"}: ${unique.size} failure(s) out of ${requests} requests`);
  process.exit(1);
}
console.log(`✓ crawl ${base || "(no basePath)"}: ${requests} requests, all 200`);
// The static server's keep-alive sockets would otherwise keep the process alive after success.
process.exit(0);
