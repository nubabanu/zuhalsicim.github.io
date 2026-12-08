// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Measures the JavaScript each page loads before any interaction, gzipped as GitHub Pages sends it,
// and fails above the budget. Chunks loaded later (the simulation, the palette) are listed apart.
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = "dist";
/** The home page's JavaScript budget before any interaction, gzipped. */
const INITIAL_JS_BUDGET = 90 * 1024;

async function gzipped(path: string): Promise<number> {
  return gzipSync(await readFile(join(DIST, path)), { level: 9 }).length;
}

function kilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const html = await readFile(join(DIST, "index.html"), "utf8");
const initial = [
  ...html.matchAll(/<script type="module"[^>]*src="\/([^"]+)"/g),
  ...html.matchAll(/<link rel="modulepreload"[^>]*href="\/([^"]+)"/g),
].map(([, path = ""]) => path);
const initialBytes = (await Promise.all(initial.map(gzipped))).reduce((a, b) => a + b, 0);

const later = (await readdir(join(DIST, "assets")))
  .filter((file) => file.endsWith(".js") && !initial.includes(`assets/${file}`))
  .map((file) => `assets/${file}`);

console.log(`Before interaction: ${kilobytes(initialBytes)} of ${kilobytes(INITIAL_JS_BUDGET)}`);
for (const path of initial) console.log(`  ${path}  ${kilobytes(await gzipped(path))}`);
console.log("Loaded on demand:");
for (const path of later) console.log(`  ${path}  ${kilobytes(await gzipped(path))}`);

if (initialBytes > INITIAL_JS_BUDGET) {
  console.error("Over budget.");
  process.exit(1);
}
