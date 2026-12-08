// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Turns the client build into one static HTML file per route. Runs after both Vite builds:
// dist/ holds the client bundle and its index.html template, dist-ssr/ the server bundle.
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const SERVER = "dist-ssr";

/** Fonts used above the fold. Preloading them lets the text render in its final face at once. */
const PRELOADED_FONTS = [
  /^source-serif-4-latin-400-normal-.*\.woff2$/,
  /^source-serif-4-latin-600-normal-.*\.woff2$/,
  /^ibm-plex-mono-latin-400-normal-.*\.woff2$/,
];

/** Extra latin-ext subsets preloaded only on Turkish pages (EN/DE pages never download them). */
const PRELOADED_FONTS_TR = [
  /^source-serif-4-latin-ext-400-normal-.*\.woff2$/,
  /^source-serif-4-latin-ext-600-normal-.*\.woff2$/,
  /^ibm-plex-mono-latin-ext-400-normal-.*\.woff2$/,
];

type Server = typeof import("../src/entry-server.tsx");

/** Replaces a placeholder that must occur exactly once; a changed template fails the build. */
function fill(html: string, marker: string, value: string): string {
  const parts = html.split(marker);
  if (parts.length !== 2) throw new Error(`index.html must contain ${marker} exactly once`);
  return parts.join(value);
}

const server = (await import(pathToFileURL(join(SERVER, "entry-server.js")).href)) as Server;
const template = await readFile(join(DIST, "index.html"), "utf8");
// Inlined, so a stored theme applies before the first paint without an extra request.
const themeBoot = await readFile("src/theme-boot.js", "utf8");
const themeBootHash = `sha256-${createHash("sha256").update(themeBoot).digest("base64")}`;
const assets = await readdir(join(DIST, "assets"));
function fontPreloads(patterns: readonly RegExp[]): string {
  return patterns
    .map((pattern) => {
      const file = assets.find((name) => pattern.test(name));
      if (!file) throw new Error(`No built font matches ${String(pattern)}`);
      return `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin>`;
    })
    .join("");
}
const preloads = fontPreloads(PRELOADED_FONTS);
const preloadsTr = preloads + fontPreloads(PRELOADED_FONTS_TR);

for (const page of server.renderPages()) {
  let html = fill(template, '<html lang="en">', `<html lang="${page.lang}">`);
  html = fill(html, "<!--security-->", server.securityTags(themeBootHash));
  html = fill(html, "<!--theme-boot-->", `<script>${themeBoot}</script>`);
  html = fill(html, "<!--head-->", page.head + (page.lang === "tr" ? preloadsTr : preloads));
  html = fill(html, "<!--app-->", page.body);
  const file = page.path.endsWith(".html")
    ? join(DIST, page.path)
    : join(DIST, page.path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

await writeFile(join(DIST, "sitemap.xml"), server.sitemap());
await writeFile(join(DIST, "llms.txt"), server.llmsTxt());
await rm(SERVER, { recursive: true });
