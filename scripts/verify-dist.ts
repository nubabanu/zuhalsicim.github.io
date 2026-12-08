// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Checks the built site for rules a unit test cannot see, because they hold for the output:
// the security tags, the head of every page, and the content rules. Fails with one line per problem.
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";

const DIST = "dist";
const SITE = "https://zuhalsicimkaradavut.com";

/** SHA-256 digests of lowercased words that must never appear in published pages or bundles. */
const BLOCKED_WORD_SHA256 = new Set([
  "74ac544de49ab020b747f10db90dd4dfe5aff154f2c78dd8fe2ca98dac8a41f8",
]);

/** Patterns that must never be published, with the reason. */
const FORBIDDEN: readonly (readonly [RegExp, string])[] = [
  [/\u2014/, "no em dashes in published copy"],
  [/lorem ipsum|TODO|FIXME/i, "no placeholder text"],
];

function hasBlockedWord(text: string): boolean {
  const seen = new Set<string>();
  for (const match of text.matchAll(/[a-z]{4,}/gi)) {
    const word = match[0].toLowerCase();
    if (seen.has(word)) continue;
    seen.add(word);
    if (BLOCKED_WORD_SHA256.has(createHash("sha256").update(word).digest("hex"))) return true;
  }
  return false;
}

async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

const problems: string[] = [];
const files = await filesIn(DIST);
const pages = files.filter((file) => file.endsWith(".html"));

for (const file of files.filter((name) => /\.(html|js|css|xml|txt)$/.test(name))) {
  const text = await readFile(file, "utf8");
  if (hasBlockedWord(text)) {
    problems.push(`${relative(DIST, file)}: contains a blocked private term`);
  }
  for (const [pattern, reason] of FORBIDDEN) {
    if (pattern.test(text)) problems.push(`${relative(DIST, file)}: ${reason}`);
  }
}

for (const file of pages) {
  const html = await readFile(file, "utf8");
  const name = relative(DIST, file);
  const expect = (ok: boolean, what: string) => {
    if (!ok) problems.push(`${name}: ${what}`);
  };
  const csp = html.indexOf('http-equiv="Content-Security-Policy"');
  expect(csp > 0 && csp < html.indexOf("<title>"), "the CSP meta tag comes before anything else");
  expect(html.includes('<meta name="referrer"'), "has a referrer policy");
  expect(/<html lang="(en|de|tr)">/.test(html), "declares its language");
  expect(/<title>[^<]{10,}<\/title>/.test(html), "has a title");
  expect(/<meta name="description" content="[^"]{50,}"/.test(html), "has a description");
  expect(!/\sstyle="/.test(html), "no inline style attributes (the CSP blocks them)");
  expect(!html.includes("<style"), "no inline <style> (the CSP blocks it)");
  const inlineScripts = html.match(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/g);
  expect(inlineScripts?.length === 1, "exactly one inline script, the hashed theme boot");
  if (name !== "404.html") {
    expect(html.includes('<link rel="canonical"'), "has a canonical link");
    expect(html.includes('property="og:image"'), "has an Open Graph image");
  }
}

// Lighthouse cannot check robots.txt: it fetches the file from inside the page, and the CSP allows
// no connection to this origin. Crawlers fetch it on their own, so the check is done here.
const robots = await readFile(join(DIST, "robots.txt"), "utf8");
const robotsLines = robots.split(/\r?\n/).filter((line) => line !== "");
const expectedRobots = ["User-agent: *", "Allow: /", `Sitemap: ${SITE}/sitemap.xml`];
if (robotsLines.join("\n") !== expectedRobots.join("\n")) {
  problems.push("robots.txt: must allow every crawler everything and name the sitemap");
}

const sitemap = await readFile(join(DIST, "sitemap.xml"), "utf8");
const llms = await readFile(join(DIST, "llms.txt"), "utf8");
if (!llms.startsWith("# ")) problems.push("llms.txt: must open with a title");
for (const file of pages.filter((page) => !page.endsWith("404.html"))) {
  const html = await readFile(file, "utf8");
  const path = `/${relative(DIST, file)
    .replaceAll("\\", "/")
    .replace(/index\.html$/, "")}`;
  const selfCanonical = html.includes(`<link rel="canonical" href="${SITE}${path}"`);
  if (selfCanonical && !sitemap.includes(`${SITE}${path}<`)) {
    problems.push(`sitemap.xml: missing ${path}`);
  }
  // llms.txt tells language models what the pages tell people, so it has to name every page too.
  if (!llms.includes(`(${SITE}${path})`)) problems.push(`llms.txt: missing ${path}`);
}

// Bluesky resolves the handle zuhalsicimkaradavut.com by reading this file: one DID, nothing else.
// The contact list links the profile by the same DID, so the two cannot point at different accounts.
const did = await readFile(join(DIST, ".well-known", "atproto-did"), "utf8").catch(() => "");
if (!/^did:plc:[a-z2-7]{24}$/.test(did)) {
  problems.push(".well-known/atproto-did: must hold one did:plc and no line break");
}
const home = await readFile(join(DIST, "index.html"), "utf8");
if (!home.includes(`https://bsky.app/profile/${did}"`)) {
  problems.push(".well-known/atproto-did: the home page must link the Bluesky profile by this DID");
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`dist/ is clean: ${String(pages.length)} pages, ${String(files.length)} files.`);
