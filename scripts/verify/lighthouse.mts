// Runs the pinned Lighthouse CLI (mobile is LH's default form factor) 3× per route against the /shiny5 build (npm run
// build:pages); medians. Fails up front on any other build, and any route whose page loads a request with HTTP status ≥ 400.
// Every run has a hard timeout (LH_TIMEOUT_MS, default 180 s): on expiry its whole process tree (LH + its Chrome) is
// killed and the run counts as a failure, so a hung page can never stall acceptance.
import { spawn, spawnSync } from "node:child_process";
import { join } from "node:path";
import { serveOut } from "./serve.mts";
import { GL_ARGS, ORIGIN, ROUTES } from "./lib.mts";

// Direct file path: the package "exports" map may not expose the CLI to require.resolve.
const cli = join(process.cwd(), "node_modules", "lighthouse", "cli", "index.js");
const TIMEOUT_MS = Number(process.env.LH_TIMEOUT_MS ?? 180_000);
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/** Resolves with stdout, or rejects with a readable reason (timeout, non-zero exit). */
function runLighthouse(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // chrome-launcher (bundled with Lighthouse) finds the installed Google Chrome; no browser download (plan §4 D3).
    const child = spawn(process.execPath, [cli, url, "--quiet", "--output=json", "--output-path=stdout",
      "--only-categories=accessibility,performance", `--chrome-flags=--headless=new ${GL_ARGS.join(" ")}`],
      { stdio: ["ignore", "pipe", "pipe"], detached: process.platform !== "win32" });
    const chunks: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (d: Buffer) => chunks.push(d));
    child.stderr.on("data", (d: Buffer) => { stderr = (stderr + d).slice(-500); });
    const timer = setTimeout(() => {
      // Only the process tree this script started.
      if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"]);
      else try { process.kill(-child.pid!, "SIGKILL"); } catch { /* already gone */ }
      reject(new Error(`timed out after ${TIMEOUT_MS / 1000}s (process tree killed)`));
    }, TIMEOUT_MS);
    child.on("error", (e) => { clearTimeout(timer); reject(e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(Buffer.concat(chunks).toString());
      else reject(new Error(`lighthouse exited with ${code}: ${stderr.trim().split("\n").pop()}`));
    });
  });
}

const server = await serveOut({ basePath: "/shiny5" });
let failed = false;

try {
  // A root build (`npm run build`) references /_next/..., which this /shiny5-prefixed server 404s: Lighthouse would then
  // audit an unstyled, JS-less page and still "pass". Refuse to run unless out/ is the `npm run build:pages` build.
  const home = await (await fetch(`${ORIGIN}/shiny5/`)).text();
  const wrongBuild = !home.includes("/shiny5/_next/");
  if (wrongBuild) {
    console.log("✗ out/ is not a /shiny5 build (its HTML does not reference /shiny5/_next/): run `npm run build:pages` first");
    failed = true;
  }
  for (const route of wrongBuild ? [] : ROUTES) {
    const a11y: number[] = [];
    const lcp: number[] = [];
    const lcpNodes: string[] = [];
    let routeFailed = false;
    for (let i = 0; i < 3 && !routeFailed; i++) {
      try {
        const lhr = JSON.parse(await runLighthouse(`${ORIGIN}/shiny5${route}`));
        const score = lhr.categories?.accessibility?.score;
        const value = lhr.audits?.["largest-contentful-paint"]?.numericValue;
        if (!Number.isFinite(score)) throw new Error("accessibility score missing");
        if (!Number.isFinite(value)) throw new Error("LCP missing");
        // Any request answered with an HTTP error (e.g. a 404 asset) means the audited page is not the real one. Only
        // status ≥ 400 counts: 206 range video and 0/-1 for aborted media are legitimate.
        const requests = lhr.audits?.["network-requests"]?.details?.items;
        if (!Array.isArray(requests)) throw new Error("network-requests audit missing");
        const bad = requests.filter((r: { statusCode?: number }) => typeof r.statusCode === "number" && r.statusCode >= 400);
        if (bad.length) throw new Error(`${bad.length} request(s) failed: ${bad.map((r: { statusCode: number; url: string }) => `${r.statusCode} ${r.url}`).join(", ")}`);
        a11y.push(Math.round(score * 100));
        lcp.push(value);
        // Lighthouse 13 folded the old largest-contentful-paint-element audit into lcp-breakdown-insight: its list
        // details carry the LCP element as the item of type "node".
        const node = lhr.audits?.["lcp-breakdown-insight"]?.details?.items?.find((it: { type?: string }) => it.type === "node");
        const found = typeof node?.snippet === "string" ? node.snippet.match(/^<[a-z0-9-]+/i) : null;
        lcpNodes.push(found ? found[0].toLowerCase() : "?");
      } catch (e) {
        console.log(`✗ ${route}  run ${i + 1}: ${e instanceof Error ? e.message : String(e)}`);
        routeFailed = true;
      }
    }
    if (routeFailed) { failed = true; continue; }
    const a = median(a11y);
    const l = Math.round(median(lcp));
    console.log(`${route}  a11y ${a11y.join("/")} → ${a}   LCP ${lcp.map(Math.round).join("/")}ms → ${l}ms   LCP element ${lcpNodes.join(",")}`);
    if (a < 95) failed = true;
    if (route === "/" && (l > 2500 || lcpNodes.some((n) => /^<(img|canvas|video|svg)$/.test(n)))) failed = true;
  }
} finally {
  server.close();
}
process.exit(failed ? 1 : 0);
