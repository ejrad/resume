#!/usr/bin/env node
/**
 * Refresh latest GitHub commits for portfolio projects into data/commits.json.
 *
 *   npm run update:commits
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { refreshCommits } from "./lib/commits.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

refreshCommits({
  rootDir: ROOT,
  log: (...args) => console.log("[commits]", ...args),
}).catch((err) => {
  console.error("[commits] fatal:", err);
  process.exit(1);
});
