// Spec §5.6: every process illustration is stroke-only, 120×120, 1.5 px, round caps/joins, currentColor.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../src/components/illustrations/process/", import.meta.url));
const NAMES = ["Lithography", "Etch", "Deposition", "Diffusion", "Implant", "Cmp", "WetClean", "Metrology"];
const problems: string[] = [];
const files = readdirSync(DIR);
for (const name of NAMES) {
  if (!files.includes(`${name}.tsx`)) { problems.push(`missing ${name}.tsx`); continue; }
  const src = readFileSync(join(DIR, `${name}.tsx`), "utf8");
  if (!src.includes('viewBox="0 0 120 120"')) problems.push(`${name}: viewBox must be 0 0 120 120`);
  if (!src.includes('stroke="currentColor"')) problems.push(`${name}: stroke must be currentColor`);
  if (!/strokeWidth=\{1\.5\}|strokeWidth="1\.5"/.test(src)) problems.push(`${name}: strokeWidth must be 1.5`);
  if (!src.includes('strokeLinecap="round"') || !src.includes('strokeLinejoin="round"')) problems.push(`${name}: round caps and joins`);
  for (const m of src.matchAll(/fill="([^"]*)"/g)) if (m[1] !== "none") problems.push(`${name}: fill="${m[1]}" (line art only)`);
  if (/strokeWidth=\{(?!1\.5\})|strokeWidth="(?!1\.5")/.test(src)) problems.push(`${name}: only one stroke width allowed`);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`✓ illustrations: ${NAMES.length} files follow spec §5.6`);
