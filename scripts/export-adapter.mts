// Next.js build adapter (next.config.ts `adapterPath`); onBuildComplete runs after `next build` has written out/.
// Windows-only export bug in next 16.2.9 (node_modules/next/dist/export/index.js, collectSegmentPaths): segment
// prefetch files are named `__next` + segment path with "/" turned into ".", but the path comes from path.relative,
// which uses "\" on Windows. So /present/'s page segment is written to out/present/__next.present/__PAGE__.txt while
// the client router prefetches out/present/__next.present.__PAGE__.txt → 404 (spec §10.12). Rename such files to the
// flat name Linux/macOS builds already produce; there nothing matches and this is a no-op.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import type { NextAdapter } from "next";

const adapter: NextAdapter = {
  name: "flat-segment-prefetch-files",
  onBuildComplete({ outputs }) {
    const nestedDirs = new Set<string>();
    for (const { filePath } of outputs.staticFiles) {
      // …\out\present\__next.present\__PAGE__.txt → […\out\present\, __next.present, __PAGE__.txt]
      const m = /^(.*[\\/])(__next\.[^\\/]+)[\\/](.+\.txt)$/.exec(filePath);
      if (!m || !existsSync(filePath)) continue; // flat already, or flattened by an earlier run
      nestedDirs.add(m[1] + m[2]);
      const flat = `${m[1]}${m[2]}.${m[3].replace(/[\\/]/g, ".")}`;
      if (!existsSync(flat)) renameSync(filePath, flat);
      else if (readFileSync(flat).equals(readFileSync(filePath))) rmSync(filePath); // same bytes: drop the duplicate
      else throw new Error(`flat-segment-prefetch-files: ${flat} exists and differs from ${filePath}; not overwriting`);
    }
    // Remove a nested folder only once no files are left in it.
    for (const dir of nestedDirs) {
      if (readdirSync(dir, { recursive: true, withFileTypes: true }).every((e) => e.isDirectory())) {
        rmSync(dir, { recursive: true });
      }
    }
  },
};

export default adapter;
