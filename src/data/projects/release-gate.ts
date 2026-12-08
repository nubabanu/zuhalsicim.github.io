// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "release-gate";
const commit = "e09d195d1f0989b72876b3f646c0efaa24869f3d";

export const releaseGate: Project = {
  slug: repo,
  area: "llm",
  commit,
  hook: {
    en: "Most release gates force pass or fail. Mine knows when an eval is too small to tell.",
    de: "Die meisten Release-Gates kennen nur Ja oder Nein. Meins sagt auch: nicht entscheidbar.",
    tr: "Çoğu release gate geçer veya kalır der. Benimki bir eval karar vermek için fazla küçükse bunu söylüyor.",
  },
  badge: {
    en: "ship / hold / ?",
    de: "freigeben / stopp / ?",
    tr: "yayınla / beklet / ?",
  },
  summary: {
    en: "Ship, hold or cannot tell for a model release, with the statistics behind each answer. FastAPI and React, {134 tests|ci} in CI.",
    de: "Freigeben, zurückhalten oder „nicht entscheidbar“ für ein Modell-Release, mit der Statistik hinter jeder Antwort. FastAPI und React, {134 Tests|ci} in der CI.",
    tr: "Bir model release'i için yayınla, beklet veya karar verilemez sonucu ve her yanıtın arkasındaki istatistik. FastAPI ve React, CI'da {134 test|ci}.",
  },
  question:
    "May this candidate model replace the current release, and if not, why? And what should the answer be when the benchmark cannot tell?",
  answer:
    "A release gate should never treat an inconclusive benchmark as a pass. On the real sql-under-compression data, the gate holds q4_k_m because its accuracy loss exceeds policy despite strong speedups, ships q8_0, and returns cannot tell for q5_k_m because too many questions disagreed to rule out a policy-breaking regression.",
  analysis: [
    {
      label: "Three-way verdict",
      detail:
        "Hold means a statistically significant loss exceeds the policy limit; cannot tell means no loss was proven, yet the run lacked power to detect a loss of the allowed size; ship covers everything else.",
    },
    {
      label: "Paired statistics",
      detail:
        "Pairs candidate and baseline question by question on disagreements only (lost vs gained) with an exact two-sided sign test, then computes the smallest detectable net loss at that disagreement count to separate ship from cannot tell.",
    },
    {
      label: "Default policy",
      detail:
        "Allows at most {1 point|policy} of accuracy loss at significance level {0.05|policy}, requires at least {1.2 times|policy} speed, and caps peak memory at {4 GB|policy} (speed and memory yield ship or hold only).",
    },
    {
      label: "Verification",
      detail:
        "Tested against the committed sql-under-compression outputs plus a live Docker Compose CI check that queries the running service for the q4_k_m hold decision.",
    },
  ],
  results: [
    "Verdict on q4_k_m (hold): {59 questions lost and 26 gained|q4Data} against f16 ({p = 0.00045|statsTests}), exceeding the {1-point|policy} limit even at {2.6 times|speedData} the speed.",
    "Verdicts on q8_0 and q5_k_m: q8_0 ships; q5_k_m returns cannot tell because {34|statsTests} differing questions could still hide a {1 point|policy} regression.",
    "Detectable-loss thresholds: the smallest net loss the sign test can flag is {9, 14 and 21 questions|statsTests} for q8_0, q5_k_m and q4_k_m respectively.",
    "Test suite: {134 tests|ci} pass in CI ({118 backend tests and 16 frontend tests|ci}).",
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
      tr: "f16'ya karşı kaybedilen ve kazanılan sorular ile karar",
    },
    unit: { en: "questions", de: "Fragen", tr: "soru" },
    legend: {
      en: ["lost", "gained"],
      de: ["verloren", "gewonnen"],
      tr: ["kaybedilen", "kazanılan"],
    },
    data: [
      { name: "q8_0 ship", left: 6, right: 5, source: "q8Data" },
      { name: "q5_k_m cannot tell", left: 14, right: 20, source: "q5Data" },
      { name: "q4_k_m hold", left: 59, right: 26, source: "q4Data" },
    ],
  },
  stack: ["Python", "FastAPI", "React", "TypeScript", "Vitest", "Docker", "GitHub Actions"],
};
