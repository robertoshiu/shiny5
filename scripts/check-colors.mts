// Spec §7.3 / §10.11.
// Rule A: in src/, colour literals (hex, rgb(), rgba(), 0xRRGGBB) only in src/theme.ts and the generated src/app/theme.css.
// Rule B: retired colours (spec §4.1.3) nowhere in the repo, except the documents that define the rule.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const rel = (p: string) => relative(ROOT, p).split(sep).join("/");

function walk(dir: string, skip: (r: string) => boolean, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (skip(rel(full))) continue;
    if (statSync(full).isDirectory()) walk(full, skip, out);
    else out.push(full);
  }
  return out;
}

const LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\b0x[0-9a-fA-F]{6}\b/g;
const SRC_ALLOW = new Set(["src/theme.ts", "src/app/theme.css"]);
const SRC_EXT = new Set([".ts", ".tsx", ".mts", ".css", ".svg"]);

const RETIRED = /#(?:ffe600|e07a5f|14100d|ff0000|0aff15|cfcfcf|8e8e8e)\b|rgba\(\s*5\s*,\s*7\s*,\s*15\s*,\s*0?\.65\s*\)/gi;
// docs/research: reverse-engineering record (spec §10.11). DESIGN.md, docs/superpowers/**, this script: they define the rule.
// docs/MEDIA-PROMPTS.md: historical generation record, pending user decision (plan §4 D7).
const REPO_SKIP =
  /^(\.git|node_modules|\.next|out|\.verify|docs\/research|docs\/superpowers)(\/|$)|^DESIGN\.md$|^docs\/MEDIA-PROMPTS\.md$|^scripts\/check-colors\.mts$|^package-lock\.json$/;
const TEXT_EXT = new Set([".ts", ".tsx", ".mts", ".mjs", ".js", ".css", ".md", ".json", ".svg", ".html", ".yml", ".yaml", ".txt"]);

const problems: string[] = [];
function scan(file: string, re: RegExp, label: string) {
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      for (const m of line.matchAll(re)) problems.push(`${label} ${rel(file)}:${i + 1}  ${m[0]}`);
    });
}

for (const f of walk(join(ROOT, "src"), () => false)) {
  if (SRC_EXT.has(extname(f)) && !SRC_ALLOW.has(rel(f))) scan(f, LITERAL, "[literal]");
}
for (const f of walk(ROOT, (r) => REPO_SKIP.test(r))) {
  if (TEXT_EXT.has(extname(f))) scan(f, RETIRED, "[retired]");
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n✗ ${problems.length} colour violation(s)`);
  process.exit(1);
}
console.log("✓ colours: no literals outside src/theme.ts + src/app/theme.css; no retired colours");
