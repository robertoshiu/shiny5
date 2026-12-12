// Spec §10.10: every committed Noto Sans TC subset weight must be ≤ 200 KB (pass/fail). T7 wires it into `npm run check`.
import { statSync } from "node:fs";

const MAX_BYTES = 200 * 1024;
let failed = false;
for (const weight of ["400", "700"]) {
  const file = `src/fonts/generated/NotoSansTC-${weight}.woff2`;
  const { size } = statSync(file);
  const kb = (size / 1024).toFixed(1);
  if (size > MAX_BYTES) {
    console.error(`✗ ${file}: ${kb} KB exceeds 200 KB`);
    failed = true;
  } else console.log(`✓ ${file}: ${kb} KB`);
}
if (failed) process.exit(1);
