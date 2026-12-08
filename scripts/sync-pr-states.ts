// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Checks open pull requests in src/data/open-source.ts against GitHub and updates any that were
// merged. Exits cleanly without touching files when nothing changed.
import { readFile, writeFile } from "node:fs/promises";
import { PULL_REQUESTS, type PullRequest } from "../src/data/open-source.ts";

interface GitHubPull {
  readonly state: "open" | "closed";
  readonly merged_at: string | null;
}

function apiUrl(url: string): string {
  const [, owner, repo, number] = /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(url) ?? [];
  if (!owner || !repo || !number) throw new Error(`Not a pull request URL: ${url}`);
  return `https://api.github.com/repos/${owner}/${repo}/pulls/${number}`;
}

function renderOpenSource(today: string, pulls: readonly PullRequest[]): string {
  const entries = pulls.map((pull) => {
    const lines = [
      "  {",
      `    repo: ${JSON.stringify(pull.repo)},`,
      `    number: ${String(pull.number)},`,
      `    url: ${JSON.stringify(pull.url)},`,
      `    state: ${JSON.stringify(pull.state)},`,
    ];
    if (pull.merged !== undefined) {
      lines.push(`    merged: ${JSON.stringify(pull.merged)},`);
    }
    lines.push(
      "    what: {",
      `      en: ${JSON.stringify(pull.what.en)},`,
      `      de: ${JSON.stringify(pull.what.de)},`,
      "    },",
      "  },",
    );
    return lines.join("\n");
  });

  return [
    "// SPDX-License-Identifier: Apache-2.0",
    "// Copyright (c) 2026 Zuhal Karadavut",
    "",
    'import type { Localized } from "./types.ts";',
    "",
    "export interface PullRequest {",
    "  readonly repo: string;",
    "  readonly number: number;",
    "  readonly url: string;",
    '  readonly state: "merged" | "open";',
    "  /** ISO date, set for merged pull requests. */",
    "  readonly merged?: string;",
    "  readonly what: Localized<string>;",
    "}",
    "",
    "/** Checked with `gh pr view` on this date; scripts/check-pr-states.ts compares it with GitHub again. */",
    `export const PR_STATES_CHECKED = ${JSON.stringify(today)};`,
    "",
    "export const PULL_REQUESTS: readonly PullRequest[] = [",
    ...entries,
    "];",
    "",
  ].join("\n");
}

const dryRun = process.argv.includes("--dry-run");
const headers: Record<string, string> = { accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const mergedDates = new Map<string, string>();
const closedWithoutMerge: PullRequest[] = [];

for (const pull of PULL_REQUESTS) {
  if (pull.state !== "open") continue;
  const response = await fetch(apiUrl(pull.url), { headers });
  if (!response.ok) throw new Error(`${pull.url}: GitHub answered ${String(response.status)}`);
  const actual = (await response.json()) as GitHubPull;
  if (actual.merged_at) {
    mergedDates.set(pull.url, actual.merged_at.slice(0, 10));
  } else if (actual.state === "closed") {
    closedWithoutMerge.push(pull);
  }
}

for (const pull of closedWithoutMerge) {
  console.warn(
    `Note: ${pull.repo} #${String(pull.number)} was closed without merge (${pull.url}).`,
  );
}

if (mergedDates.size === 0) {
  console.log("No open pull requests were merged.");
  process.exit(0);
}

const today = new Date().toISOString().slice(0, 10);
const alreadyMerged = PULL_REQUESTS.filter((pull) => pull.state === "merged");
const newlyMerged: PullRequest[] = [];
const stillOpen: PullRequest[] = [];

for (const pull of PULL_REQUESTS) {
  if (pull.state === "merged") continue;
  const merged = mergedDates.get(pull.url);
  if (merged !== undefined) {
    newlyMerged.push({ ...pull, state: "merged", merged });
  } else {
    stillOpen.push(pull);
  }
}

const reordered: readonly PullRequest[] = [...alreadyMerged, ...newlyMerged, ...stillOpen];
const summaryLines = newlyMerged.map(
  (pull) => `- ${pull.repo} #${String(pull.number)} (merged ${pull.merged ?? today}): ${pull.url}`,
);

console.log(`Newly merged pull requests (${String(newlyMerged.length)}):`);
console.log(summaryLines.join("\n"));

if (dryRun) {
  console.log("Dry run: no files written.");
  process.exit(0);
}

await writeFile("src/data/open-source.ts", renderOpenSource(today, reordered), "utf8");

const layoutPath = "src/components/Layout.tsx";
const layout = await readFile(layoutPath, "utf8");
const updatedLayout = layout.replace(
  /export const UPDATED = "\d{4}-\d{2}-\d{2}";/,
  `export const UPDATED = ${JSON.stringify(today)};`,
);
if (updatedLayout !== layout) {
  await writeFile(layoutPath, updatedLayout.replaceAll("\r\n", "\n"), "utf8");
}

const summaryPath = process.env.PR_SYNC_SUMMARY_PATH;
if (summaryPath) {
  const body = [
    "Updated pull request states from GitHub:",
    "",
    ...summaryLines,
    "",
    ...(closedWithoutMerge.length > 0
      ? [
          "Closed without merge (left unchanged for review):",
          "",
          ...closedWithoutMerge.map(
            (pull) => `- ${pull.repo} #${String(pull.number)}: ${pull.url}`,
          ),
          "",
        ]
      : []),
  ].join("\n");
  await writeFile(summaryPath, body, "utf8");
}
