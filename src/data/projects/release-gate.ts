// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "release-gate";
const commit = "e09d195d1f0989b72876b3f646c0efaa24869f3d";

export const releaseGate: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "Ship, hold or cannot tell for a model release, with the statistics behind each answer. FastAPI and React, {134 tests|ci} in CI.",
    de: "Freigeben, zurückhalten oder „nicht entscheidbar“ für ein Modell-Release, mit der Statistik hinter jeder Antwort. FastAPI und React, {134 Tests|ci} in der CI.",
  },
  question:
    "May this candidate model replace the current release, and if not, why? And what should the answer be when the benchmark cannot tell?",
  answer:
    "On the real results of sql-under-compression it holds q4_k_m: {59 questions lost and 26 gained|q4Data} against f16 ({p = 0.00045|statsTests}), more than the {1-point|policy} policy allows, although it is {2.6 times|speedData} as fast. q8_0 ships. q5_k_m gets cannot tell: no loss is shown, but with {34|statsTests} differing questions a loss of {1 point|policy} could hide in that run. {134 tests|ci} pass in CI.",
  measured: [
    "The app pairs a candidate with the current release question by question. Only the questions where they differ count: lost (current right, candidate wrong) and gained (the reverse). The exact two-sided sign test says how likely a split this uneven is if both are equally good.",
    "Hold means a loss is shown and it is larger than the policy allows. Cannot tell means no loss is shown, but the run could not have shown a loss of the allowed size either. Ship is everything else.",
    "For every number of differing questions the app computes the smallest net loss the test could call significant: {9, 14 and 21 questions|statsTests} for q8_0, q5_k_m and q4_k_m. That number decides between ship and cannot tell.",
    "Speed and memory are single measurements, so they only give ship or hold. The default policy: at most {1 point|policy} of accuracy loss, at least {1.2 times|policy} the speed, at most {4 GB|policy} of peak memory, significance level {0.05|policy}.",
    "Tests: {118 backend tests and 16 frontend tests|ci}. CI also starts the app with docker compose, as the quick start does, and asks it for the q4_k_m decision, which must be hold.",
  ],
  limits: [
    "The gate compares the observed loss with the allowance. It is not a formal non-inferiority test.",
    "One JSON file is the release store, for one process. No authentication.",
  ],
  reproduce: {
    commands: ["docker compose up --build", "pytest", "cd frontend && npm ci && npm test"],
    note: "The app then runs on localhost. The files in data/ are copies of the benchmark's result files, the same apart from line endings.",
  },
  sources: {
    ci: ciRun(repo, "46355942638"),
    q4Data: pinned(repo, commit, "data/results-full-dev/q4_k_m.json"),
    q8Data: pinned(repo, commit, "data/results-full-dev/q8_0.json"),
    q5Data: pinned(repo, commit, "data/results-full-dev/q5_k_m.json"),
    speedData: pinned(repo, commit, "data/results/"),
    statsTests: pinned(repo, commit, "tests/test_stats.py"),
    policy: pinned(repo, commit, "README.md"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "diverging",
    title: {
      en: "Lost and gained against f16, and the decision",
      de: "Verloren und gewonnen gegenüber f16, und die Entscheidung",
    },
    unit: { en: "questions", de: "Fragen" },
    legend: { en: ["lost", "gained"], de: ["verloren", "gewonnen"] },
    data: [
      { name: "q8_0 ship", left: 6, right: 5, source: "q8Data" },
      { name: "q5_k_m cannot tell", left: 14, right: 20, source: "q5Data" },
      { name: "q4_k_m hold", left: 59, right: 26, source: "q4Data" },
    ],
  },
  stack: ["Python", "FastAPI", "React", "TypeScript", "Vitest", "Docker", "GitHub Actions"],
};
