// Build with the GitHub Pages base path (spec §7.2, §10.9, §10.12).
import { execSync } from "node:child_process";
execSync("npm run build", { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE_PATH: "/shiny5" } });
