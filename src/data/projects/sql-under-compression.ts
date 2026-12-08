// SPDX-License-Identifier: Apache-2.0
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
  hook: {
    en: "Shrinking an SQL model to 4-bit drops accuracy and surprisingly uses more RAM than 5-bit.",
    de: "4-Bit-Quantisierung kostet SQL-Antworten und braucht überraschend mehr RAM als 5 Bit.",
    tr: "Bir SQL modelini 4-bit'e küçültmek doğruluğu düşürüyor ve şaşırtıcı biçimde 5-bit'ten fazla RAM kullanıyor.",
  },
  badge: { en: "q4 > q5 RAM", de: "q4 > q5 RAM", tr: "q4 > q5 RAM" },
  summary: {
    en: "One small code model at four llama.cpp precisions on {1,034|full} Spider questions. 4-bit costs {3.2 points|accuracyRun}; 8-bit costs nothing this run can see.",
    de: "Ein kleines Code-Modell in vier llama.cpp-Präzisionen auf {1.034|full} Spider-Fragen. 4-Bit kostet {3,2 Punkte|accuracyRun}, 8-Bit nichts, was dieser Lauf sehen kann.",
    tr: "{1.034|full} Spider sorusunda dört llama.cpp precision seviyesinde küçük bir kod modeli. 4-bit {3,2 puan|accuracyRun} kaybettiriyor; 8-bit bu koşunun görebileceği bir kayıp oluşturmuyor.",
  },
  question:
    "When a small open code model is quantized for llama.cpp, how many correct SQL answers does it lose, and what does it save in file size, memory and speed?",
  answer:
    "4-bit quantization costs real SQL execution accuracy, while 8-bit and 5-bit show no detectable loss on the full Spider development set. In exchange, 4-bit shrinks the model file to a third of f16 and generates tokens more than twice as fast, though llama.cpp's runtime weight repacking makes q4_k_m use more RAM than q5_k_m.",
  analysis: [
    {
      label: "Dataset & prompt",
      detail:
        "All {1,034|full} questions of the Spider development set across real SQLite schemas. Every prompt contains only the CREATE TABLE statements and the question, decoded greedily (temperature {0|f16Full}, cap {256|f16Full} new tokens).",
    },
    {
      label: "Precisions compared",
      detail:
        "Four llama.cpp formats of Qwen2.5-Coder-1.5B-Instruct: f16 baseline, q8_0, q5_k_m, and q4_k_m.",
    },
    {
      label: "Scoring & pairing",
      detail:
        "Execution accuracy checks whether the first generated SQL statement returns the exact reference rows on SQLite. Each precision is paired question by question against f16 using an exact two-sided sign test on disagreements only.",
    },
    {
      label: "Hardware isolation",
      detail:
        "File size, peak memory (VmHWM), and tokens per second come from running all four precisions back-to-back on one {2|speedFiles}-vCPU GitHub runner so machine differences never mix with compression.",
    },
  ],
  results: [
    "Accuracy loss at 4-bit: q4_k_m answered {614|q4Full} of {1,034|full} correctly against {647|f16Full} at f16, a drop of {3.2 points|accuracyRun} ({59 questions lost and 26 gained|q4Full}, exact sign test {p < 0.001|q4Full}).",
    "Higher precisions: q8_0 ({6|q8Full} lost, {5|q8Full} gained) and q5_k_m ({14|q5Full} lost, {20|q5Full} gained) showed no statistically significant loss against f16.",
    "Size, speed and memory: q4_k_m is {a third of the f16 size|speedFiles} and runs at {2.6 times the tokens per second|speedRun}, yet uses more peak RAM than q5_k_m ({2.03 against 1.56 GB|speedFiles}) because llama.cpp keeps a repacked weight copy ({596.53 MiB|q4Load}).",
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
      tr: "f16'ya karşı kaybedilen ve kazanılan sorular",
    },
    unit: { en: "questions", de: "Fragen", tr: "soru" },
    legend: {
      en: ["lost", "gained"],
      de: ["verloren", "gewonnen"],
      tr: ["kaybedilen", "kazanılan"],
    },
    data: [
      { name: "q8_0", left: 6, right: 5, source: "q8Full" },
      { name: "q5_k_m", left: 14, right: 20, source: "q5Full" },
      { name: "q4_k_m", left: 59, right: 26, source: "q4Full" },
    ],
  },
  stack: ["Python", "llama.cpp", "llama-cpp-python", "pruna", "SQLite", "GitHub Actions"],
  doi: "10.5281/zenodo.24711638",
};
