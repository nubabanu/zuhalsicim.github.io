// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Source } from "./types.ts";

const GITHUB_USER = "zuhalsicim";

export function repoUrl(repo: string): string {
  return `https://github.com/${GITHUB_USER}/${repo}`;
}

/** A file or folder pinned to a commit, so the proof cannot change under the link. */
export function pinned(repo: string, commit: string, path: string): Source {
  const kind = path.endsWith("/") ? "tree" : "blob";
  return {
    label: path,
    url: `${repoUrl(repo)}/${kind}/${commit}/${path.replace(/\/$/, "")}`,
  };
}

export function ciRun(repo: string, runId: string): Source {
  return { label: `CI run ${runId}`, url: `${repoUrl(repo)}/actions/runs/${runId}` };
}

export function commitSource(repo: string, commit: string): Source {
  return { label: `commit ${commit.slice(0, 7)}`, url: `${repoUrl(repo)}/commit/${commit}` };
}
