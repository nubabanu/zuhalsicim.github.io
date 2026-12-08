// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Compares each pull request's state on the site with its state on GitHub. Runs weekly in CI, so
// a merge or a close shows up as a failing run instead of an outdated line on the site.
import { PULL_REQUESTS } from "../src/data/open-source.ts";

interface GitHubPull {
  readonly state: "open" | "closed";
  readonly merged_at: string | null;
}

function apiUrl(url: string): string {
  const [, owner, repo, number] = /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(url) ?? [];
  if (!owner || !repo || !number) throw new Error(`Not a pull request URL: ${url}`);
  return `https://api.github.com/repos/${owner}/${repo}/pulls/${number}`;
}

const headers: Record<string, string> = { accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const changed: string[] = [];
for (const pull of PULL_REQUESTS) {
  const response = await fetch(apiUrl(pull.url), { headers });
  if (!response.ok) throw new Error(`${pull.url}: GitHub answered ${String(response.status)}`);
  const actual = (await response.json()) as GitHubPull;
  const state = actual.merged_at ? "merged" : actual.state;
  if (state !== pull.state)
    changed.push(`${pull.url}: the site says ${pull.state}, GitHub says ${state}`);
}

if (changed.length > 0) {
  console.error(changed.join("\n"));
  process.exit(1);
}
console.log(`All ${String(PULL_REQUESTS.length)} pull request states match GitHub.`);
