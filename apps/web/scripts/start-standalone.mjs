/**
 * Production server for `output: "standalone"`.
 * - Ensures public/ + static are copied (fixes missing brand images).
 * - Binds HOSTNAME=localhost to avoid Next 400s when HOSTNAME was 0.0.0.0.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const standaloneApp = join(webRoot, ".next", "standalone", "apps", "web");
const serverJs = join(standaloneApp, "server.js");
const brandLogo = join(standaloneApp, "public", "brand", "koinonia-logo.png");

if (!existsSync(serverJs)) {
  console.error(
    "[start-standalone] Missing .next/standalone/apps/web/server.js — run `pnpm build` first.",
  );
  process.exit(1);
}

if (!existsSync(brandLogo)) {
  console.warn("[start-standalone] public/ not found in standalone output — running prepare-standalone…");
  const { execSync } = await import("node:child_process");
  execSync("node scripts/prepare-standalone.mjs", { cwd: webRoot, stdio: "inherit" });
}

const env = {
  ...process.env,
  HOSTNAME: process.env.HOSTNAME && process.env.HOSTNAME !== "0.0.0.0" ? process.env.HOSTNAME : "localhost",
  PORT: process.env.PORT ?? "3000",
};

const child = spawn(process.execPath, [serverJs], {
  cwd: standaloneApp,
  env,
  stdio: "inherit",
});

child.on("exit", (code) => process.exit(code ?? 0));
