// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "table-aware-chunking";
const commit = "27858d2920222775e5f6b0552309c4b96bb1a63e";

export const tableAwareChunking: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "Keeping tables whole when chunking finds the evidence more often: {+11.7|cmp} recall@5 points at the smaller chunk size, on {1,147|cmp} FinQA questions.",
    de: "Tabellen beim Chunking ganz zu lassen findet die Belege öfter: {+11,7|cmp} Punkte recall@5 bei der kleineren Chunk-Größe, auf {1.147|cmp} FinQA-Fragen.",
  },
  question:
    "Does a chunker that keeps tables whole find the evidence for a question more often than one that cuts by length, at the same size budget and with the same embedding model?",
  answer:
    "Against fixed token windows, yes: {+9.3|cmp} recall@5 points at {256 tokens|cmp} ({95 % interval +5.7 to +13.0|cmp}) and {+11.7|cmp} at {128 tokens|cmp} ({+8.1 to +15.3|cmp}), on all {1,147|cmp} FinQA test questions. Against a recursive splitter it depends on the size: no measurable gain at {256 tokens|cmp} ({+1.2, interval -0.6 to +3.1|cmp}), {+3.3|cmp} at {128 tokens|cmp}.",
  measured: [
    "Three chunkers at the same budgets: fixed token windows, a recursive splitter that prefers paragraph and line breaks, and a structure-aware chunker that keeps each table whole or splits it into groups of whole rows with the header repeated.",
    "Same embedding model for all (multilingual-e5-small), searched against all {2,789|manifest} pages. Evidence recall@5: the share of a question's annotated evidence found in the top five chunks.",
    "Comparisons are paired per question. The intervals are bootstrap intervals clustered by page, because questions on the same page are not independent.",
    "The comparisons were planned before the run. One more comparison, the variant with a context sentence before each table piece against the recursive splitter, is marked in the results as added after the run.",
  ],
  limits: [
    "One domain (financial reports), one small embedding model, English only.",
    "Retrieval only: no language model answers were scored.",
  ],
  reproduce: {
    commands: [
      "pip install torch --index-url https://download.pytorch.org/whl/cpu",
      "pip install -r requirements-dev.txt",
      "python -m tachunk all",
      "pytest",
    ],
    note: "Runs on a CPU. The command fetches and checks FinQA, chunks, embeds, searches, compares and prints every table. CI runs the tests and a small smoke run on every push.",
  },
  sources: {
    cmp: pinned(repo, commit, "results/comparisons.json"),
    manifest: pinned(repo, commit, "results/manifest.json"),
    runs: pinned(repo, commit, "results/e5-small/"),
    ci: ciRun(repo, "46297618893"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "dots",
    title: {
      en: "Gain in evidence recall@5, with the 95 % interval",
      de: "Gewinn bei evidence recall@5, mit 95-%-Intervall",
    },
    unit: { en: "points", de: "Punkte" },
    scale: "linear",
    reference: { value: 0, label: { en: "no difference", de: "kein Unterschied" } },
    data: [
      {
        name: { en: "vs fixed, 256 tokens", de: "vs. fest, 256 Tokens" },
        value: 9.3,
        low: 5.7,
        high: 13.0,
        label: "+9.3",
        source: "cmp",
      },
      {
        name: { en: "vs fixed, 128 tokens", de: "vs. fest, 128 Tokens" },
        value: 11.7,
        low: 8.1,
        high: 15.3,
        label: "+11.7",
        source: "cmp",
      },
      {
        name: { en: "vs recursive, 256 tokens", de: "vs. rekursiv, 256 Tokens" },
        value: 1.2,
        low: -0.6,
        high: 3.1,
        label: "+1.2",
        source: "cmp",
      },
      {
        name: { en: "vs recursive, 128 tokens", de: "vs. rekursiv, 128 Tokens" },
        value: 3.3,
        low: 1.6,
        high: 5.0,
        label: "+3.3",
        source: "cmp",
      },
    ],
  },
  stack: ["Python", "sentence-transformers", "multilingual-e5-small", "NumPy", "GitHub Actions"],
};
