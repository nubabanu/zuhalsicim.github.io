// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "sql-under-compression";
const commit = "de7854c6c10dfb33b3329477a094388d0ccf203d";

/** Exported on its own, so the live check can link its table without loading the project text. */
export const sqlSources = {
  accuracyRun: ciRun(repo, "45529640714"),
  speedRun: ciRun(repo, "45508785082"),
  full: pinned(repo, commit, "results-full-dev/"),
  f16Full: pinned(repo, commit, "results-full-dev/f16.json"),
  q8Full: pinned(repo, commit, "results-full-dev/q8_0.json"),
  q5Full: pinned(repo, commit, "results-full-dev/q5_k_m.json"),
  q4Full: pinned(repo, commit, "results-full-dev/q4_k_m.json"),
  speedFiles: pinned(repo, commit, "results/"),
  q4First: pinned(repo, commit, "results/q4_k_m.json"),
  q4Load: pinned(repo, commit, "results/q4_k_m.llama_load.txt"),
  commit: commitSource(repo, commit),
} as const;

export const sqlUnderCompression: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "One small code model at four llama.cpp precisions on {1,034|full} Spider questions. 4-bit costs {3.2 points|accuracyRun}; 8-bit costs nothing this run can see.",
    de: "Ein kleines Code-Modell in vier llama.cpp-Präzisionen auf {1.034|full} Spider-Fragen. 4-Bit kostet {3,2 Punkte|accuracyRun}, 8-Bit nichts, was dieser Lauf sehen kann.",
  },
  question:
    "When a small open code model is quantized for llama.cpp, how many correct SQL answers does it lose, and what does it save in file size, memory and speed?",
  answer:
    "4-bit costs answers, 8-bit does not. On all {1,034|full} questions of the Spider development set, Qwen2.5-Coder-1.5B-Instruct at q4_k_m answers {614|q4Full} correctly against {647|f16Full} at f16: {3.2 points|accuracyRun} lower, with {59 questions lost and 26 gained|q4Full} (exact sign test, {p < 0.001|q4Full}). The q4_k_m file is {a third of the f16 size|speedFiles} and generates {2.6 times the tokens per second|speedRun}.",
  measured: [
    "Every precision gets the same questions, decoded greedily (temperature {0|f16Full}, at most {256|f16Full} new tokens). The prompt holds the CREATE TABLE statements of the database and the question, nothing else.",
    "An answer is right if its first SQL statement returns the same rows as the reference query on the SQLite database. This is execution accuracy.",
    "Each precision is paired with f16 question by question. Only the questions where the two differ enter the exact two-sided sign test.",
    "Size, peak memory (VmHWM) and tokens per second come from a run with all four precisions one after the other on one GitHub machine with {2|speedFiles} virtual CPUs, so different CPUs do not mix with the effect of compression.",
    "q4_k_m needs more RAM than q5_k_m ({2.03 against 1.56 GB|speedFiles}), because llama.cpp keeps a repacked copy of its weights ({596.53 MiB|q4Load}).",
  ],
  limits: [
    "One small model on a public dataset it has very probably seen in training. The point is the comparison between precisions, not the absolute accuracy.",
    "My first run with {200|speedFiles} questions could not see the 4-bit loss ({p = 0.42|q4First}). Only the full set could.",
    "Speed is one run on one shared machine. Other machines give other speeds.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements.txt",
      "python fetch_spider.py data",
      "python compress.py q4_k_m model",
      "python evaluate.py model data/spider 1034 output/q4_k_m.json",
      "python make_table.py output",
    ],
    note: "Or in the Actions tab: run the benchmark workflow with all questions and the four precisions. The published accuracy run took {1 hour 41 minutes|accuracyRun} on four GitHub machines at once.",
  },
  sources: sqlSources,
  chart: {
    kind: "diverging",
    title: {
      en: "Questions lost and gained against f16",
      de: "Verlorene und gewonnene Fragen gegenüber f16",
    },
    unit: { en: "questions", de: "Fragen" },
    legend: { en: ["lost", "gained"], de: ["verloren", "gewonnen"] },
    data: [
      { name: "q8_0", left: 6, right: 5, source: "q8Full" },
      { name: "q5_k_m", left: 14, right: 20, source: "q5Full" },
      { name: "q4_k_m", left: 59, right: 26, source: "q4Full" },
    ],
  },
  stack: ["Python", "llama.cpp", "llama-cpp-python", "pruna", "SQLite", "GitHub Actions"],
  doi: "10.5281/zenodo.24711638",
};
