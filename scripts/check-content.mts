// Spec §10.5: stats only in src/content/stats.ts; six-layer definitions only in src/content/architecture.ts.
// Prose that merely mentions a metric (e.g. "RTO ≤ 4hr") is allowed; exact stat values as string literals are not.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { STATS } from "../src/content/stats.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const rel = (p: string) => relative(ROOT, p).split(sep).join("/");
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if ([".ts", ".tsx"].includes(extname(full))) out.push(full);
  }
  return out;
}

const problems: string[] = [];
const LAYER_TERM = /zh:\s*"L[1-6] [^"]*層"/;
const values = Object.values(STATS).map((s) => s.value);

for (const file of walk(join(ROOT, "src"))) {
  const r = rel(file);
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    const at = `${r}:${i + 1}`;
    if (r !== "src/content/architecture.ts" && LAYER_TERM.test(line)) problems.push(`[layer] ${at}  ${line.trim()}`);
    if (r === "src/content/stats.ts") return;
    for (const v of values) {
      const quoted = [`"${v}"`, `'${v}'`, `\`${v}\``].some((q) => line.includes(q));
      const jsxText = line.includes(`>${v}<`);
      // In components a bare number or percentage ("7", "100%") is usually CSS/props; only JSX text counts there.
      const pureNumber = /^\d+%?$/.test(v);
      const isContent = r.startsWith("src/content/");
      if (jsxText || (quoted && (isContent || !pureNumber))) problems.push(`[stat] ${at}  ${v}`);
    }
  });
}
for (const gone of ["home", "about", "solutions"]) {
  const p = `src/content/details/${gone}.ts`;
  if (existsSync(join(ROOT, p))) problems.push(`[file] ${p} should have been merged away`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n✗ ${problems.length} single-source violation(s)`);
  process.exit(1);
}
console.log(`✓ content: ${values.length} stats only in stats.ts; layers only in architecture.ts`);
