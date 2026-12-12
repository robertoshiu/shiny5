// Runs the pinned Lighthouse CLI (mobile is LH's default form factor) 3× per route against the /shiny5 build; medians.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { serveOut } from "./serve.mts";
import { GL_ARGS, ORIGIN, ROUTES } from "./lib.mts";

// Direct file path: the package "exports" map may not expose the CLI to require.resolve.
const cli = join(process.cwd(), "node_modules", "lighthouse", "cli", "index.js");
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const server = await serveOut({ basePath: "/shiny5" });
// chrome-launcher (bundled with Lighthouse) finds the installed Google Chrome; no browser download (plan §4 D3).
const env = process.env;
let failed = false;

for (const route of ROUTES) {
  const a11y: number[] = [];
  const lcp: number[] = [];
  const lcpNodes: string[] = [];
  for (let i = 0; i < 3; i++) {
    const json = execFileSync(process.execPath, [cli, `${ORIGIN}/shiny5${route}`, "--quiet", "--output=json", "--output-path=stdout",
      "--only-categories=accessibility,performance", `--chrome-flags=--headless=new ${GL_ARGS.join(" ")}`], { env, maxBuffer: 64 << 20 }).toString();
    const lhr = JSON.parse(json);
    a11y.push(Math.round(lhr.categories.accessibility.score * 100));
    lcp.push(lhr.audits["largest-contentful-paint"].numericValue);
    const found = JSON.stringify(lhr.audits["largest-contentful-paint-element"]?.details ?? {}).match(/"snippet":"(<[a-z0-9-]+)/);
    lcpNodes.push(found ? found[1] : "?");
  }
  const a = median(a11y);
  const l = Math.round(median(lcp));
  console.log(`${route}  a11y ${a11y.join("/")} → ${a}   LCP ${lcp.map(Math.round).join("/")}ms → ${l}ms   LCP element ${lcpNodes.join(",")}`);
  if (a < 95) failed = true;
  if (route === "/" && (l > 2500 || lcpNodes.some((n) => /^<(img|canvas|video|svg)$/.test(n)))) failed = true;
}
server.close();
process.exit(failed ? 1 : 0);
