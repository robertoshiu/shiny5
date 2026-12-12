// Rendered-page audit for spec §10.1–§10.4: layout, text backgrounds, CJK weight, contrast, token pairs.
// Usage: node scripts/verify/audit.mts [--route /]   (default: every route)
import { mkdirSync } from "node:fs";
import { serveOut } from "./serve.mts";
import { ALLOWED, ORIGIN, ROUTES, arg, launch, tokenTable } from "./lib.mts";

// Runs inside the page via page.evaluate(audit, { tokens, allowed, deck }).
function audit({ tokens, allowed, deck }: { tokens: Record<string, string>; allowed: Record<string, string[]>; deck: boolean }) {
  const CJK = /[　-〿㐀-䶿一-鿿豈-﫿＀-￯]/;
  const out: string[] = [];
  const label = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${(el.textContent ?? "").trim().slice(0, 30)}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`[h-scroll] page is ${document.documentElement.scrollWidth}px wide`);

  const isMedia = (el: Element) => /^(CANVAS|IMG|VIDEO)$/.test(el.tagName);
  type RGBA = [number, number, number, number];
  const parse = (c: string): RGBA => {
    const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
    return [r, g, b, a];
  };
  const over = ([r, g, b, a]: RGBA, [br, bg2, bb]: number[]) => [r * a + br * (1 - a), g * a + bg2 * (1 - a), b * a + bb * (1 - a)];
  const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const contrast = (x: number[], y: number[]) => { const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const el = node.parentElement;
    if (!el || !node.data.trim() || seen.has(el) || el.closest("svg, [aria-hidden='true'], [inert], script, style")) continue;
    seen.add(el);
    // All direct text of the element: the CJK weight check is per element, not per first text node.
    const own = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => (n as Text).data).join("");
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0 || r.width === 0 || r.height === 0) continue;

    // §10.3 CJK weight
    if (CJK.test(own) && !["400", "700"].includes(cs.fontWeight)) out.push(`[weight ${cs.fontWeight}] ${label(el)}`);
    // §10.1 clipped text
    if ((cs.overflow === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1) out.push(`[clipped] ${label(el)}`);

    // §10.2 effective background: the first ancestor that paints something. A background-image met before any
    // solid colour means the text sits on an image → violation.
    let bgEl: Element | null = el;
    let bg = "";
    let onImage = false;
    while (bgEl) {
      const bcs = getComputedStyle(bgEl);
      if (bcs.backgroundImage !== "none") { onImage = true; break; }
      if (bcs.backgroundColor !== "rgba(0, 0, 0, 0)" && bcs.backgroundColor !== "transparent") { bg = bcs.backgroundColor; break; }
      bgEl = bgEl.parentElement;
    }
    if (onImage) out.push(`[on-image] ${label(el)}`);

    // §10.2 canvas / img / video under the text: inspect the paint stack at the text's centre.
    // "/" and "/careers/": never allowed. "/present/": allowed only when the text's solid / panel-90 background
    // element is painted above the media.
    // elementsFromPoint only sees the viewport: scroll the text into view first, then use its viewport rect.
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const vr = el.getBoundingClientRect();
    const stack = document.elementsFromPoint(vr.left + vr.width / 2, vr.top + vr.height / 2);
    const mediaIdx = stack.findIndex(isMedia);
    if (mediaIdx > -1) {
      const bgIdx = bgEl ? stack.indexOf(bgEl) : -1;
      const panelAbove = bgIdx > -1 && bgIdx < mediaIdx && bgEl !== document.body && bgEl !== document.documentElement;
      if (!deck || !panelAbove) out.push(`[on-media ${stack[mediaIdx].tagName}] ${label(el)}`);
    }

    if (!onImage) {
      // §10.4 rendered contrast: computed text colour vs effective background colour, WCAG 2.x, truncated to
      // 2 decimals. Translucent backgrounds (panel-90) are composited over white = worst case (spec §4.1.1).
      const back = over(parse(bg || "rgb(255, 255, 255)"), [255, 255, 255]);
      const fore = over(parse(cs.color), back);
      const ratio = Math.floor(contrast(fore, back) * 100) / 100;
      const size = parseFloat(cs.fontSize);
      const min = size >= 24 || (Number(cs.fontWeight) >= 700 && size >= 18.66) ? 3 : 4.5;
      if (ratio < min) out.push(`[contrast ${ratio} < ${min}] ${label(el)}`);

      // DESIGN §2 token rule (combinations only, not ratios).
      const fgToken = tokens[cs.color];
      const bgToken = tokens[bg];
      if (!fgToken) out.push(`[colour ${cs.color}] ${label(el)}`);
      else if (!bgToken) out.push(`[background ${bg}] ${label(el)}`);
      else if (!(allowed[fgToken] ?? []).includes(bgToken)) out.push(`[pair ${fgToken} on ${bgToken}] ${label(el)}`);
    }
  }
  // §10.3 only Noto 400/700 font faces registered
  for (const f of document.fonts) if (/noto/i.test(f.family) && !["400", "700"].includes(f.weight)) out.push(`[font-face] ${f.family} ${f.weight}`);
  return out;
}

const only = arg("route", "");
const routes = only ? ROUTES.filter((r) => r === only || r === `${only.replace(/\/?$/, "/")}`) : ROUTES;
if (routes.length === 0) { console.error(`unknown route ${only}`); process.exit(2); }

mkdirSync(".verify", { recursive: true });
const server = await serveOut();
const browser = await launch();
const tokens = tokenTable();
let violations = 0;

const shot = (route: string, width: number, state: string) =>
  `.verify/${route === "/" ? "home" : route.replaceAll("/", "")}-${width}${state ? `-${state}` : ""}.png`;

try {
  for (const route of routes) {
    for (const [width, height] of [[390, 844], [1440, 900]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      const res = await page.goto(`${ORIGIN}${route}`).catch(() => null);
      if (!res || res.status() !== 200) {
        console.log(`✗ ${route} @${width}  [load] status ${res?.status() ?? "failed"}`);
        violations++;
        await page.close();
        continue;
      }
      await page.waitForLoadState("networkidle");
      const deck = route === "/present/";
      const states: Array<[string, boolean]> = [[deck ? "preload" : "", deck]];

      const run = async (state: string, isDeck: boolean) => {
        await page.screenshot({ path: shot(route, width, state), fullPage: true });
        const found = await page.evaluate(audit, { tokens, allowed: ALLOWED, deck: isDeck });
        const tag = `${route} @${width}${state ? ` ${state}` : ""}`;
        if (found.length === 0) console.log(`✓ ${tag}`);
        for (const v of found) console.log(`✗ ${tag}  ${v}`);
        violations += found.length;
      };

      for (const [state, isDeck] of states) await run(state, isDeck);
      if (deck) {
        const enter = page.locator("[data-present-enter]");
        // Skip only when the button does not exist at all; once it exists, failing to enable or click is a violation.
        const exists = await enter.waitFor({ state: "attached", timeout: 3000 }).then(() => true, () => false);
        if (!exists) {
          console.log(`[skip] present HUD @${width} (no [data-present-enter]; expected until T23)`);
        } else {
          try {
            await page.locator("[data-present-enter]:not([disabled])").waitFor({ timeout: 15000 });
            await enter.click();
            await page.waitForTimeout(1500);
            await run("hud", true);
          } catch (e) {
            console.log(`✗ ${route} @${width} hud  [error] ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
            violations++;
          }
        }
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
console.log(violations === 0 ? "audit: clean" : `audit: ${violations} violation(s)`);
process.exit(violations === 0 ? 0 : 1);
