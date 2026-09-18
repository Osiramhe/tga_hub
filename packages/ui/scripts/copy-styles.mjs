import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const src = join(root, "src");
const dist = join(root, "dist");

mkdirSync(dist, { recursive: true });

cpSync(join(src, "styles.css"), join(dist, "styles.css"));
cpSync(join(src, "styles"), join(dist, "styles"), { recursive: true });
