/**
 * Next.js `output: "standalone"` does not copy `public/` or `.next/static` into the
 * standalone folder. Without this step, `next start` serves stale/wrong assets locally.
 */
import { cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const standaloneApp = join(webRoot, ".next", "standalone", "apps", "web");

if (!existsSync(join(standaloneApp, "server.js"))) {
  console.warn("[prepare-standalone] No standalone server.js — skip (run next build first).");
  process.exit(0);
}

cpSync(join(webRoot, "public"), join(standaloneApp, "public"), { recursive: true });
cpSync(join(webRoot, ".next", "static"), join(standaloneApp, ".next", "static"), {
  recursive: true,
});

console.log("[prepare-standalone] Copied public/ and .next/static into standalone output.");
