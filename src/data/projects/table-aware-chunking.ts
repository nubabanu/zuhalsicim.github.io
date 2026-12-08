// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "table-aware-chunking";
const commit = "27858d2920222775e5f6b0552309c4b96bb1a63e";

export const tableAwareChunking: Project = {
  slug: repo,
  area: "llm",
  commit,
  hook: {
    en: "Keeping table headers intact adds 11.7 recall@5 points at 128 tokens, against fixed windows.",
    de: "Ganze Tabellenköpfe bringen plus 11,7 recall@5-Punkte bei 128 Tokens, gegenüber festen Fenstern.",
    tr: "Tablo başlıklarını bütün tutmak, 128 token'da sabit pencerelere kıyasla 11,7 recall@5 puanı kazandırıyor.",
  },
  badge: { en: "+11.7 at 128 tokens", de: "+11,7 bei 128 Tokens", tr: "128 token'da +11,7" },
  summary: {
    en: "Keeping tables whole when chunking finds the evidence more often: {+11.7|cmp} recall@5 points at {128 tokens|cmp} against fixed windows, on {1,147|cmp} FinQA questions. Against a recursive splitter the gain at that size is {+3.3|cmp}.",
    de: "Tabellen beim Chunking ganz zu lassen findet die Belege öfter: {+11,7|cmp} Punkte recall@5 bei {128 Tokens|cmp} gegenüber festen Fenstern, auf {1.147|cmp} FinQA-Fragen. Gegenüber einem rekursiven Splitter beträgt der Gewinn bei dieser Größe {+3,3|cmp}.",
    tr: "Chunking sırasında tabloları bütün tutmak kanıtı daha sık buluyor: {1.147|cmp} FinQA sorusunda sabit pencerelere kıyasla {128 token'da|cmp} {+11,7|cmp} recall@5 puanı. Özyinelemeli bölücüye karşı bu boyuttaki kazanç {+3,3|cmp}.",
  },
  question:
    "Does a chunker that keeps tables whole find the evidence for a question more often than one that cuts by length, at the same size budget and with the same embedding model?",
  answer:
    "Yes against fixed token windows at both tested chunk budgets, because naive length cuts sever table rows from their headers and surrounding context. Against a recursive paragraph-and-line splitter, table-aware chunking only pulls clearly ahead at the tighter chunk budget where tables are forced to split.",
  analysis: [
    {
      label: "Dataset & splits",
      detail:
        "FinQA financial report corpus spanning {2,789|manifest} pages and {8,281|manifest} total questions ({6,251|manifest} train, {883|manifest} dev, {1,147|manifest} test across {380|manifest} test pages).",
    },
    {
      label: "Evidence breakdown",
      detail:
        "On the {1,147|manifest} evaluated test questions, {706|manifest} require table evidence only, {283|manifest} text evidence only, and {158|manifest} mixed table-and-text evidence.",
    },
    {
      label: "Chunkers & budgets",
      detail:
        "Compares fixed token windows, a recursive paragraph/line splitter, and a structure-aware chunker that keeps tables whole or repeats headers across whole-row groups, matched at {128|cmp} and {256|cmp} token budgets.",
    },
    {
      label: "Retrieval & statistics",
      detail:
        "All variants use multilingual-e5-small across all {2,789|manifest} pages, scored on evidence recall@5 with paired comparisons and page-clustered bootstrap intervals. Pre-registered comparisons are separated from a post-hoc context-prefix variant.",
    },
  ],
  results: [
    "Versus fixed token windows (all {1,147|cmp} FinQA test questions): {+9.3|cmp} recall@5 points at {256 tokens|cmp} ({95 % interval +5.7 to +13.0|cmp}) and {+11.7|cmp} points at {128 tokens|cmp} ({+8.1 to +15.3|cmp}).",
    "Versus recursive splitter: no measurable difference at {256 tokens|cmp} ({+1.2, interval -0.6 to +3.1|cmp}), rising to a clear {+3.3|cmp} point gain at {128 tokens|cmp}.",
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
      tr: "Kanıt recall@5 kazancı, %95 güven aralığıyla",
    },
    unit: { en: "points", de: "Punkte", tr: "puan" },
    scale: "linear",
    reference: {
      value: 0,
      label: { en: "no difference", de: "kein Unterschied", tr: "fark yok" },
    },
    data: [
      {
        name: {
          en: "vs fixed, 256 tokens",
          de: "vs. fest, 256 Tokens",
          tr: "sabit pencereye karşı, 256 token",
        },
        value: 9.3,
        low: 5.7,
        high: 13.0,
        label: "+9.3",
        source: "cmp",
      },
      {
        name: {
          en: "vs fixed, 128 tokens",
          de: "vs. fest, 128 Tokens",
          tr: "sabit pencereye karşı, 128 token",
        },
        value: 11.7,
        low: 8.1,
        high: 15.3,
        label: "+11.7",
        source: "cmp",
      },
      {
        name: {
          en: "vs recursive, 256 tokens",
          de: "vs. rekursiv, 256 Tokens",
          tr: "özyinelemeliye karşı, 256 token",
        },
        value: 1.2,
        low: -0.6,
        high: 3.1,
        label: "+1.2",
        source: "cmp",
      },
      {
        name: {
          en: "vs recursive, 128 tokens",
          de: "vs. rekursiv, 128 Tokens",
          tr: "özyinelemeliye karşı, 128 token",
        },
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
