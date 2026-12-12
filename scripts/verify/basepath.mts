// Build without basePath and with /shiny5, crawling each result (spec §10.12).
import { spawnSync } from "node:child_process";

const fail = (status: number | null) => {
  if (status !== 0) process.exit(1);
};
const npm = (script: string) => fail(spawnSync("npm", ["run", script], { shell: true, stdio: "inherit" }).status);
// No shell here: process.execPath may contain spaces.
const crawl = (...extra: string[]) =>
  fail(spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/verify/crawl.mts", ...extra], { stdio: "inherit" }).status);

npm("build");
crawl();
npm("build:pages");
crawl("--base", "/shiny5");
