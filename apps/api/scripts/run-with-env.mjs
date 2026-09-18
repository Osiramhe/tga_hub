import { config } from "dotenv";
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

if (existsSync(join(root, ".env.local"))) {
  config({ path: join(root, ".env.local") });
} else if (existsSync(join(root, ".env"))) {
  config({ path: join(root, ".env") });
}

const command = process.argv.slice(2).join(" ");
if (!command) {
  console.error("Usage: node scripts/run-with-env.mjs <command>");
  process.exit(1);
}

execSync(command, { stdio: "inherit", env: process.env, cwd: root });
