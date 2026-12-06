// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "tunnel-taught";
const commit = "2b3bca904de643f692e8af05b73c1aa9c3322894";

export const tunnelTaught: Project = {
  slug: repo,
  area: "science",
  commit,
  liveUrl: "https://zuhalsicimkaradavut.com/tunnel-taught/",
  liveLabel: { en: "Live wind tunnel", de: "Live-Windkanal" },
  summary: {
    en: "A 2D lattice-Boltzmann wind tunnel in Python/NVIDIA Warp and browser WebGPU that scores aerodynamic fairings across {23|board} AI designers ({66|board} attempts, {623|board} answers): one attempt ranked Grok 4.7 second ({1.115|board}), three attempts dropped it to ninth ({1.169|board}), and web/code tools did not beat plain text.",
    de: "Ein 2D-Lattice-Boltzmann-Windkanal in Python/NVIDIA Warp und WebGPU im Browser bewertet Verkleidungen von {23|board} KI-Designern ({66|board} Versuche, {623|board} Antworten): Ein Versuch setzte Grok 4.7 auf Platz zwei ({1,115|board}), drei Versuche auf Platz neun ({1,169|board}), und Web-/Code-Tools schlugen reinen Text nicht.",
  },
  question:
    "When a real fluid-dynamics solver replaces an LLM judge, how well do language models design low-drag fairings in eight tunnel runs, can a long optimiser cheat the coarse practice grid, and how stable is a single-attempt leaderboard?",
  answer:
    "Across {23|board} scored designers, {66|board} attempts and {623|board} recorded answers (bare cargo official drag {1.519|trial}), only Claude Fable stayed tightly clustered across all {3|board} attempts ({1.1035|board}, {1.1038|board} and {1.1057|board}, removing {27 %|board} of drag with {8|board} practice runs per attempt). Single attempts ranked shapes rather than designers: Grok 4.7 scored {1.115|board} first (second overall) and {1.320|board} and {1.169|board} next (ninth overall), while web search and code execution in Grok 4.7 Heavy scored a {1.173|board} median versus {1.169|board} with no tools. Shifting the bare cargo by a fraction of one coarse grid cell moved drag from {1.446 to 1.593|study} ({10 %|study} spread), so the official judge averages {4|curse} sub-cell offsets on a finer curved-wall grid; {2,048|curse} CMA-ES practice runs did not reward-hack it (rank correlation {0.988|curse}, reaching {1.093|curse} official drag and passing the top eight-run LLM designs between {512 and 1,024|curse} runs).",
  measured: [
    "Solver validated against the Schaefer and Turek cylinder-in-a-channel benchmark: drag {5.594|channel} and lift {0.0104|channel} at low Reynolds number, plus peak drag {3.251|channel}, peak lift {0.992|channel} and Strouhal number {0.302|channel} in the shedding regime.",
    "Throughput reaches {746 million|referee} cell updates per second on a laptop RTX 3050 ({27 times|referee} CPU) and {2,455 million|refereeT4} cell updates per second on a Tesla T4 in batches of {16|refereeT4}; browser WebGPU matches Python Warp on bare cargo ({1.5583 against 1.558|trial}).",
    "All {36|refereeT4} recorded official trial numbers (drag, spread and four grid positions across six shapes) reproduced identically to four decimal places across GPUs; Hypothesis fuzzing ran {10,000|commit} generated inputs per rule over every parser before the sitting.",
    "Blind random search placed sixteenth of {23|board} ({10|board} attempts, median {1.236|board}), while CMA-ES needed between {512 and 1,024|curse} practice runs to pass the best eight-run language-model attempts.",
  ],
  limits: [
    "One aerodynamic task and at most five attempts per model route; tall outlines spanning nearly the full build box destabilised the coarse practice run in {94 of 623|board} answers.",
    "The five routes into the exam (provider endpoints, Kaggle, desktop agent files and chat app) give designers different thinking budgets, so each row ranks a model as served by that route.",
  ],
  reproduce: {
    commands: [
      "uv sync && uv run pytest",
      "uv run python scripts/validate_referee.py a b c d e",
      "uv run python scripts/exam_board.py --table",
    ],
    note: "Try the live browser wind tunnel directly at zuhalsicimkaradavut.com/tunnel-taught/ (WebGPU with CPU fallback). All {623|board} raw answers and scripts are committed under MIT.",
  },
  sources: {
    board: {
      label: "results/exam_board.json",
      url: pinned(repo, commit, "results/exam_board.json").url,
    },
    trial: {
      label: "results/trial_official.json",
      url: pinned(repo, commit, "results/trial_official.json").url,
    },
    curse: {
      label: "results/winners_curse.json",
      url: pinned(repo, commit, "results/winners_curse.json").url,
    },
    study: {
      label: "results/judge_study.jsonl",
      url: pinned(repo, commit, "results/judge_study.jsonl").url,
    },
    channel: {
      label: "results/benchmark_channel.jsonl",
      url: pinned(repo, commit, "results/benchmark_channel.jsonl").url,
    },
    referee: {
      label: "results/referee.jsonl",
      url: pinned(repo, commit, "results/referee.jsonl").url,
    },
    refereeT4: {
      label: "results/referee_t4.jsonl",
      url: pinned(repo, commit, "results/referee_t4.jsonl").url,
    },
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Official median drag coefficient by designer, lower is better",
      de: "Offizieller Median-Widerstandsbeiwert je Designer, kleiner ist besser",
    },
    unit: { en: "drag coefficient", de: "Widerstandsbeiwert" },
    scale: "linear",
    reference: {
      value: 1.519,
      label: { en: "bare cargo (1.519)", de: "nackte Fracht (1,519)" },
    },
    data: [
      {
        name: { en: "CMA-ES (2,048 tries)", de: "CMA-ES (2.048 Versuche)" },
        value: 1.093,
        label: "1.093",
        source: "curse",
      },
      {
        name: "Claude Fable",
        value: 1.104,
        label: "1.104",
        source: "board",
      },
      {
        name: "Command A+",
        value: 1.139,
        label: "1.139",
        source: "board",
      },
      {
        name: "Claude Opus",
        value: 1.146,
        label: "1.146",
        source: "board",
      },
      {
        name: "Gemini 4 Argon",
        value: 1.155,
        label: "1.155",
        source: "board",
      },
      {
        name: { en: "Grok 4.7 (no tools)", de: "Grok 4.7 (ohne Tools)" },
        value: 1.169,
        label: "1.169",
        source: "board",
      },
      {
        name: { en: "Grok 4.7 Heavy (tools)", de: "Grok 4.7 Heavy (Tools)" },
        value: 1.173,
        label: "1.173",
        source: "board",
      },
      {
        name: { en: "Random search", de: "Zufallssuche" },
        value: 1.236,
        label: "1.236",
        source: "board",
      },
    ],
  },
  stack: ["Python", "NVIDIA Warp", "TypeScript", "WebGPU", "WGSL", "Lattice Boltzmann"],
};
