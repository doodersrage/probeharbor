#!/usr/bin/env node
/**
 * After `pnpm build`: the local-development database guard is off in the
 * built Worker (see scripts/lib/devGuardBuild.mjs). Exit 1 otherwise.
 * Usage: pnpm check:build-dev-guard [dist/server]
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { devGuardProblems } from "./lib/devGuardBuild.mjs";

const root = process.argv[2] ?? "dist/server";
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(m?js)$/.test(entry.name)) files.push({ path, source: readFileSync(path, "utf8") });
  }
};
try {
  walk(root);
} catch (error) {
  console.error(`Can't read ${root}: ${error.message}. Run pnpm build first.`);
  process.exit(1);
}
const problems = devGuardProblems(files);
if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
console.log(`Dev database guard is off in the build (${files.length} files checked).`);
