// Behaviour checks for spec §10.6–§10.9 and §10.13, plus the §7.6 deck-keys-only-on-/present rule
// and the §6.4 architecture motion controls (user decision 2026-12-13, WCAG 2.2.2).
// Each check runs in its own Playwright context; failures are collected and reported together.
import type { Browser, BrowserContext, Locator, Page } from "playwright-core";
import { serveOut } from "./serve.mts";
import { ORIGIN, launch } from "./lib.mts";

const failures: string[] = [];
const eq = (what: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};
const ok = (what: string, cond: boolean) => {
  if (!cond) throw new Error(what);
};

async function check(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e) {
    failures.push(name);
    console.log(`✗ ${name}\n    ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
}

async function withContext(browser: Browser, options: Parameters<Browser["newContext"]>[0], fn: (page: Page, ctx: BrowserContext) => Promise<void>) {
  const ctx = await browser.newContext(options);
  try {
    await fn(await ctx.newPage(), ctx);
  } finally {
    await ctx.close();
  }
}

/** Enter the deck from the preload screen. */
async function enterDeck(page: Page) {
  const enter = page.locator("[data-present-enter]:not([disabled])");
  await enter.waitFor({ timeout: 20000 });
  await enter.click();
  await page.locator("[data-present-counter]").waitFor({ timeout: 10000 });
}

/** Put the architecture diagram in the middle of the viewport, so it is ≥ 50 % visible (spec §6.4). */
const centreArchitecture = (page: Page) =>
  page.locator("[data-arch]").first().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

/** Running data-flow arrow animations. */
const runningFlows = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "arch-flow" && a.playState === "running").length);

const expandedLayers = (page: Page) =>
  page.$$eval("[data-arch-layer][aria-expanded='true']", (els) => els.map((e) => e.getAttribute("data-arch-layer")));

const desktop = { viewport: { width: 1440, height: 900 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const server = await serveOut();
const browser = await launch();

try {
  await check("§10.7 JS disabled: headline, CTA and subtitle are present", () =>
    withContext(browser, { javaScriptEnabled: false }, async (page) => {
      const { HERO } = await import("../../src/content/hero.ts");
      await page.goto(`${ORIGIN}/`);
      eq("h1 text", (await page.locator("h1").first().innerText()).replace(/\s+/g, ""), HERO.headline.zh.replace(/\s+/g, ""));
      const cta = page.locator("#hero-cta a");
      ok("#hero-cta has at least one link", (await cta.count()) >= 1);
      ok("#hero-cta link visible", await cta.first().isVisible());
      ok("subtitle visible", await page.getByText(HERO.subtitle.zh, { exact: true }).first().isVisible());
    }));

  await check("§10.8 reduced motion: static hero, no .glb, architecture idle, reveals settled", () =>
    withContext(browser, { ...desktop, reducedMotion: "reduce" }, async (page) => {
      const glb: string[] = [];
      page.on("request", (r) => { if (/\.glb(\?|$)/.test(r.url())) glb.push(r.url()); });
      await page.goto(`${ORIGIN}/`);
      const activeLayers = () => page.$$eval("[data-arch-layer][aria-pressed='true']", (els) => els.map((e) => e.getAttribute("data-arch-layer")));
      eq("[data-hero-visual] mode", await page.locator("[data-hero-visual]").first().getAttribute("data-mode"), "static");
      eq("[data-arch] autoplay", await page.locator("[data-arch]").first().getAttribute("data-autoplay"), "off");
      const before = await activeLayers();
      ok("[data-arch-layer][aria-pressed=true] exists (architecture rendered)", before.length > 0);
      await page.waitForTimeout(7000);
      eq("active architecture layer after 7s", await activeLayers(), before);
      eq("[data-hero-visual] mode after 7s", await page.locator("[data-hero-visual]").first().getAttribute("data-mode"), "static");
      eq(".glb requests", glb, []);
      const playing = await page.$$eval("[data-arch-flow]", (els) => els.map((e) => e.getAttribute("data-playing")));
      ok("[data-arch-flow] elements exist", playing.length > 0);
      ok("every [data-arch-flow] has data-playing=false", playing.every((p) => p === "false"));
      // Scroll to the bottom in steps so any in-view observers fire.
      for (let y = 0; y < 60; y++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(60); }
      await page.waitForTimeout(500);
      ok("[data-reveal] elements exist", (await page.locator("[data-reveal]").count()) > 0);
      const unsettled = await page.$$eval("[data-reveal]", (els) =>
        els.map((e) => { const cs = getComputedStyle(e); return { id: e.getAttribute("data-reveal"), t: cs.transform, o: cs.opacity }; })
          .filter((s) => s.t !== "none" || s.o !== "1"));
      eq("[data-reveal] elements not at transform:none / opacity:1", unsettled, []);
      eq("delivery replication video is paused", await page.$eval("[data-section=delivery] video", (v) => (v as HTMLVideoElement).paused), true);
    }));

  await check("§10.9 keyboard: architecture layers, view toggle and modules", () =>
    withContext(browser, desktop, async (page) => {
      await page.goto(`${ORIGIN}/`);
      const focused = (sel: string) => page.evaluate((s) => !!document.activeElement?.matches(s), sel);
      const tabTo = async (sel: string, max = 250) => {
        for (let i = 0; i < max; i++) {
          await page.keyboard.press("Tab");
          if (await focused(sel)) return;
        }
        throw new Error(`Tab never reached ${sel}`);
      };
      const layerOf = () => page.evaluate(() => document.activeElement?.getAttribute("data-arch-layer") ?? null);
      await tabTo("[data-arch-layer]");
      const ids = await page.$$eval("[data-arch-layer]", (els) => els.map((e) => e.getAttribute("data-arch-layer")));
      let i = ids.indexOf(await layerOf());
      for (let n = 0; n < 6; n++) {
        await page.keyboard.press("ArrowRight");
        i = (i + 1) % ids.length; // roving focus wraps after the last layer
        eq(`focused layer after ArrowRight #${n + 1}`, await layerOf(), ids[i]);
        eq(`aria-pressed on ${ids[i]}`, await page.evaluate(() => document.activeElement?.getAttribute("aria-pressed")), "true");
      }
      await tabTo("[data-arch-view='module']");
      await page.keyboard.press("Enter");
      eq("[data-arch] data-view", await page.locator("[data-arch]").first().getAttribute("data-view"), "module");
      const first = await page.locator("[data-arch-module]").first().getAttribute("data-arch-module");
      await tabTo(`[data-arch-module='${first}']`);
      await page.keyboard.press("Space");
      eq("first module aria-pressed", await page.locator(`[data-arch-module='${first}']`).getAttribute("aria-pressed"), "true");
    }));

  // User decision 2026-12-13: however a layer detail is opened, auto-advance stops for good.
  const opens: Array<[string, Parameters<Browser["newContext"]>[0], (layer: Locator) => Promise<void>]> = [
    ["1440 mouse click", desktop, (l) => l.click()],
    ["390 touch tap", phone, (l) => l.tap()],
    // Assistive tech and voice control can send a click with no pointer, key or focus event before it.
    ["1440 bare click event", desktop, (l) => l.dispatchEvent("click")],
  ];
  for (const [how, options, open] of opens) {
    await check(`§6.4 opening a layer detail stops autoplay for good: ${how}`, () =>
      withContext(browser, options, async (page) => {
        await page.goto(`${ORIGIN}/`);
        await centreArchitecture(page);
        await page.locator("[data-arch][data-autoplay='on']").first().waitFor({ timeout: 5000 });
        await open(page.locator("[data-arch-layer='L4']").first());
        eq("expanded layer after opening L4", await expandedLayers(page), ["L4"]);
        // Back in view (opening may have scrolled), so only the interaction can keep autoplay off.
        await centreArchitecture(page);
        await page.waitForTimeout(6600);
        eq("expanded layer 6.6 s later", await expandedLayers(page), ["L4"]);
        eq("[data-arch] autoplay", await page.locator("[data-arch]").first().getAttribute("data-autoplay"), "off");
      }));
  }

  await check("§6.4 WCAG 2.2.2 data-flow pause button: stops autoplay, Tab, Enter / Space, zh → en label", () =>
    withContext(browser, desktop, async (page) => {
      const { UI } = await import("../../src/content/site.ts");
      const toggle = page.locator("[data-arch-flow-toggle]").first();
      const label = () => toggle.getAttribute("aria-label");
      const autoplay = () => page.locator("[data-arch]").first().getAttribute("data-autoplay");
      // Pressing the button is an interaction like any other.
      await page.goto(`${ORIGIN}/`);
      await centreArchitecture(page);
      await page.locator("[data-arch][data-autoplay='on']").first().waitFor({ timeout: 5000 });
      await toggle.click();
      eq("[data-arch] autoplay after clicking the pause button", await autoplay(), "off");
      // Keyboard, on a fresh page. The button is rendered only once hydration knows motion is allowed.
      await page.reload();
      await toggle.waitFor({ timeout: 10000 });
      await centreArchitecture(page);
      await page.locator("[data-arch-flow][data-playing='true']").first().waitFor({ timeout: 5000 });
      // Tab order: the next stop after the view toggle (Tab-reachable, §10.9). Both are in view, so nothing scrolls.
      await page.locator("[data-arch-view='module']").first().focus();
      await page.keyboard.press("Tab");
      ok("Tab from the view toggle reaches the pause button", await page.evaluate(() => !!document.activeElement?.matches("[data-arch-flow-toggle]")));
      ok("data-flow arrows run before pausing", (await runningFlows(page)) > 0);
      eq("label before pausing", await label(), UI.pauseFlow.zh);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(300);
      eq("running data-flow animations after Enter", await runningFlows(page), 0);
      eq("label after Enter", await label(), UI.playFlow.zh);
      await page.keyboard.press("Space");
      await page.waitForTimeout(300);
      ok("data-flow arrows run again after Space", (await runningFlows(page)) > 0);
      eq("label after Space", await label(), UI.pauseFlow.zh);
      eq("[data-arch] autoplay after play (resumes only the arrows)", await autoplay(), "off");
      await page.locator("button[data-lang='en']:visible").first().click();
      await page.waitForFunction(() => document.documentElement.lang === "en", undefined, { timeout: 1000 });
      eq("label in English", await label(), UI.pauseFlow.en);
      await toggle.click();
      eq("label in English after pausing", await label(), UI.playFlow.en);
    }));

  await check("§6.4 WCAG 2.2.2 reduced motion: diagram in view stays static, no pause button", () =>
    withContext(browser, { ...desktop, reducedMotion: "reduce" }, async (page) => {
      await page.goto(`${ORIGIN}/`);
      await page.waitForLoadState("networkidle");
      await centreArchitecture(page);
      await page.waitForTimeout(1000);
      eq("[data-arch] autoplay", await page.locator("[data-arch]").first().getAttribute("data-autoplay"), "off");
      eq("running data-flow animations", await runningFlows(page), 0);
      eq("[data-arch-flow-toggle] count", await page.locator("[data-arch-flow-toggle]").count(), 0);
      // Hydrated (a click opens a layer), and still nothing moves and no button appears.
      await page.locator("[data-arch-layer='L4']").first().click();
      eq("expanded layer after clicking L4", await expandedLayers(page), ["L4"]);
      eq("running data-flow animations after the click", await runningFlows(page), 0);
      eq("[data-arch-flow-toggle] count after the click", await page.locator("[data-arch-flow-toggle]").count(), 0);
    }));

  await check("§10.13 language: choice persists across routes", () =>
    withContext(browser, desktop, async (page) => {
      await page.goto(`${ORIGIN}/`);
      await page.locator("button[data-lang='en']:visible").first().click();
      await page.waitForFunction(() => document.documentElement.lang === "en", undefined, { timeout: 1000 });
      for (const route of ["/careers/", "/present/"]) {
        await page.goto(`${ORIGIN}${route}`);
        await page.waitForFunction(() => document.documentElement.lang === "en", undefined, { timeout: 5000 }).catch(() => {
          throw new Error(`html lang is not "en" on ${route}`);
        });
      }
    }));

  await check("§10.6 both modes list the same sections in the same order", () =>
    withContext(browser, desktop, async (page) => {
      const { SECTIONS } = await import("../../src/content/sections.ts");
      const ids = SECTIONS.map((s) => s.id);
      await page.goto(`${ORIGIN}/`);
      const site = await page.$$eval("section[data-section]", (els) => els.map((el) => {
        const labelled = el.getAttribute("aria-labelledby");
        const title = el.getAttribute("aria-label") ?? (labelled ? labelled.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ") : "");
        return { id: el.getAttribute("data-section"), title };
      }));
      eq("/ section order", site.map((s) => s.id), ids);
      SECTIONS.forEach((s, n) => ok(`/ section "${s.id}" title "${site[n].title}" lacks "${s.title.zh}"`, site[n].title.includes(s.title.zh)));
      await page.goto(`${ORIGIN}/present/`);
      await enterDeck(page);
      await page.locator("[data-present-index-trigger]").click();
      await page.locator("[data-present-index] li").first().waitFor();
      const deck = await page.$$eval("[data-present-index] li", (els) => els.map((e) => e.textContent ?? ""));
      eq("/present index length", deck.length, ids.length);
      SECTIONS.forEach((s, n) => ok(`/present index #${n + 1} "${deck[n]}" lacks "${s.title.zh}"`, deck[n].includes(s.title.zh)));
    }));

  await check("§7.6 deck keys act only on /present", () =>
    withContext(browser, desktop, async (page) => {
      await page.goto(`${ORIGIN}/present/`);
      await enterDeck(page);
      const counter = (want: string) =>
        page.waitForFunction((w) => document.querySelector("[data-present-counter]")?.textContent?.trim() === w, want, { timeout: 8000 })
          .catch(async () => { throw new Error(`counter: got "${await page.locator("[data-present-counter]").textContent()}", want "${want}"`); });
      await page.keyboard.press("PageDown");
      await counter("02 / 07");
      await page.keyboard.press("ArrowRight");
      await counter("03 / 07");
      await page.keyboard.press("PageUp");
      await counter("02 / 07");
      await page.goto(`${ORIGIN}/`);
      await page.locator("[data-hero-visual][data-mode='live']").waitFor({ timeout: 20000 });
      const before = await page.evaluate(() => window.scrollY);
      await page.keyboard.press("PageDown");
      await page.waitForTimeout(800);
      ok(`PageDown did not scroll / (scrollY ${before} → ${await page.evaluate(() => window.scrollY)})`, (await page.evaluate(() => window.scrollY)) > before);
    }));

  await check("§7.6 /present return control is a link to the site homepage", () =>
    withContext(browser, desktop, async (page) => {
      await page.goto(`${ORIGIN}/present/`);
      await enterDeck(page);
      const ret = page.locator("a[aria-label='Return to ShinyLogic']");
      eq("return control count", await ret.count(), 1);
      eq("return link resolved href", await ret.evaluate((a) => (a as HTMLAnchorElement).href), `${ORIGIN}/`);
      await page.mouse.move(300, 300);
      await ret.click();
      await page.waitForURL(`${ORIGIN}/`, { timeout: 10000 });
    }));

  await check("§7.6 deck close buttons: aria-label follows the language toggle", () =>
    withContext(browser, desktop, async (page) => {
      const { UI } = await import("../../src/content/site.ts");
      await page.goto(`${ORIGIN}/present/`);
      await enterDeck(page);
      // The HUD may be idle-hidden and the index hides it: click the toggle through the DOM, not the pointer.
      const setLang = async (lang: "zh" | "en") => {
        await page.evaluate((l) => document.querySelector<HTMLButtonElement>(`button[data-lang='${l}']`)?.click(), lang);
        await page.waitForFunction((l) => document.documentElement.lang === l, lang === "zh" ? "zh-Hant" : "en", { timeout: 2000 });
      };
      const label = (sel: string) => page.locator(`${sel} button[aria-label]`).first().getAttribute("aria-label");
      await page.mouse.move(300, 300);
      await page.locator("[data-present-index-trigger]").click();
      await page.locator("[data-present-index]").waitFor();
      eq("index close label zh", await label("[data-present-index]"), UI.closeIndex.zh);
      await setLang("en");
      eq("index close label en", await label("[data-present-index]"), UI.closeIndex.en);
      await page.keyboard.press("Escape");
      await page.locator("[data-present-index]").waitFor({ state: "detached" });
      await setLang("zh");
      await page.keyboard.press("ArrowRight"); // slide 1 has no inspect panel
      await page.waitForFunction(() => document.querySelector("[data-present-counter]")?.textContent?.trim() === "02 / 07", undefined, { timeout: 8000 });
      await page.mouse.move(500, 400);
      await page.locator("[data-present-inspect]").first().click();
      const panel = page.locator("button[aria-label]", { hasText: "×" });
      await panel.first().waitFor();
      eq("inspect close label zh", await panel.first().getAttribute("aria-label"), UI.closeInspect.zh);
      await setLang("en");
      eq("inspect close label en", await panel.first().getAttribute("aria-label"), UI.closeInspect.en);
    }));

  for (const [name, options] of [["1440", desktop], ["390", phone]] as const) {
    // Emulated touch contexts do not turn mouse moves into pointer events on the page: wake the HUD with a tap there.
    const wake = (page: Page, x: number, y: number) => (options === phone ? page.touchscreen.tap(x, y) : page.mouse.move(x, y));
    await check(`§7.6 idle (${name}): slide card stays visible, controls hide, input brings them back`, () =>
      withContext(browser, options, async (page) => {
        const { SECTIONS } = await import("../../src/content/sections.ts");
        await page.goto(`${ORIGIN}/present/`);
        await enterDeck(page);
        const title = page.locator("[data-present-title]").first();
        const next = page.locator("button[aria-label='Next slide']");
        const ret = page.locator("a[aria-label='Return to ShinyLogic']");
        // Effective state of an element: own visibility plus the product of opacity along its ancestors.
        const state = (loc: Locator) =>
          loc.evaluate((el) => {
            let opacity = 1;
            for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
            return { visibility: getComputedStyle(el).visibility, opacity };
          });
        await wake(page, 300, 300);
        await page.waitForTimeout(3500); // hold still past the 3 s idle timer
        // The 200 ms fade only starts on the next rendered frame, which software WebGL can delay by seconds.
        await page.waitForFunction(() => getComputedStyle(document.querySelector("a[aria-label='Return to ShinyLogic']")!).visibility === "hidden", undefined, { timeout: 30000 });
        ok("idle: title text", ((await title.textContent()) ?? "").includes(SECTIONS[0].title.zh));
        eq("idle: title state", await state(title), { visibility: "visible", opacity: 1 });
        eq("idle: next arrow visibility", (await state(next)).visibility, "hidden");
        eq("idle: return link visibility", (await state(ret)).visibility, "hidden");
        await wake(page, 195, 200);
        await page.waitForFunction(() => getComputedStyle(document.querySelector("a[aria-label='Return to ShinyLogic']")!).visibility === "visible", undefined, { timeout: 30000 });
        eq("active: next arrow visibility", (await state(next)).visibility, "visible");
        eq("active: title state", await state(title), { visibility: "visible", opacity: 1 });
      }));
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.log(`behavior: ${failures.length} check(s) failed`);
  process.exit(1);
}
console.log("behavior: all checks passed");
