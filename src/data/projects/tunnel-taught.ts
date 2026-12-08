// SPDX-License-Identifier: Apache-2.0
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
  liveLabel: { en: "Live wind tunnel", de: "Live-Windkanal", tr: "Canlı rüzgar tüneli" },
  hook: {
    en: "A 2D wind tunnel scored 23 designers, including blind random search. Most models got lucky once, then fell apart.",
    de: "Ein 2D-Windkanal bewertete 23 Designer, darunter blinde Zufallssuche. Die meisten Modelle hatten einmal Glück und brachen dann ein.",
    tr: "2D bir rüzgar tüneli, kör rastgele arama dahil 23 tasarımcıyı puanladı. Çoğu model bir kez şanslıydı, sonra dağıldı.",
  },
  badge: {
    en: "drag 1.519 → 1.104",
    de: "Widerstand 1,519 → 1,104",
    tr: "sürüklenme 1,519 → 1,104",
  },
  summary: {
    en: "A 2D lattice-Boltzmann wind tunnel in Python/NVIDIA Warp and browser WebGPU scoring aerodynamic fairings from {23|board} AI designers: single attempts ranked shapes rather than models, web and code tools did not beat plain text, and sub-cell grid averaging kept a {2,048|curse}-run optimiser from cheating the coarse grid.",
    de: "Ein 2D-Lattice-Boltzmann-Windkanal in Python/NVIDIA Warp und WebGPU im Browser bewertet Verkleidungen von {23|board} KI-Designern: Einzelversuche ordneten eher Formen als Modelle ein, Web- und Code-Tools schlugen reinen Text nicht, und Subzell-Mittelung verhinderte, dass ein Optimierer mit {2.048|curse} Läufen das grobe Gitter ausnutzte.",
    tr: "Python/NVIDIA Warp ve tarayıcı WebGPU üzerinde çalışan bir 2D lattice-Boltzmann rüzgar tüneli {23|board} AI tasarımcısının aerodinamik kaportalarını puanlıyor: tek denemeler modelleri değil şekilleri sıraladı, web ve kod araçları düz metni geçemedi ve hücre-altı ızgara ortalaması {2.048|curse} koşuluk bir optimize edicinin kaba ızgarayı kandırmasını engelledi.",
  },
  question:
    "When a real fluid-dynamics solver replaces an LLM judge, how well do language models design low-drag fairings in eight tunnel runs, can a long optimiser cheat the coarse practice grid, and how stable is a single-attempt leaderboard?",
  answer:
    "Strong language models cut drag substantially within eight practice runs, yet single-attempt leaderboards are noisy because most models swing widely across repeats while only Claude Fable stayed tightly clustered. Giving a model web search and code execution did not beat plain text. On the solver side, sub-cell placement on a coarse grid shifts bare-cargo drag enough to distort rankings, so averaging four sub-cell offsets on a finer curved-wall judge kept a long CMA-ES sweep aligned with true drag instead of reward-hacking the practice grid.",
  analysis: [
    {
      label: "Task & cohort",
      detail:
        "Design a low-drag aerodynamic fairing around a fixed cargo box within {8|board} coarse practice runs per attempt. The board scores {23|board} designers across {66|board} attempts and {623|board} recorded answers via five routes (API endpoints, Kaggle, desktop agents, chat apps, plus random search and CMA-ES baselines).",
    },
    {
      label: "Grid & official judge",
      detail:
        "Because shifting the bare cargo by a fraction of one coarse cell moved drag from {1.446 to 1.593|study} ({10 %|study} spread), practice runs use a fast coarse grid while official scores average {4|curse} sub-cell offsets on a finer curved-wall grid.",
    },
    {
      label: "Solver validation",
      detail:
        "Compared with the Schaefer and Turek cylinder-in-a-channel benchmark in both steady low-Reynolds and vortex-shedding regimes, cross-checked between Python/NVIDIA Warp and browser WebGPU, and fuzzed with Hypothesis ({10,000|commit} generated inputs per rule).",
    },
    {
      label: "Repeat & optimiser checks",
      detail:
        "Multi-attempt repeats separate repeatable design skill from lucky single shapes, and a {2,048|curse}-run CMA-ES sweep tests whether long search can exploit coarse-grid artefacts.",
    },
  ],
  results: [
    "Top LLM consistency: against bare cargo official drag of {1.519|trial}, Claude Fable clustered tightly across all {3|board} attempts ({1.1035|board}, {1.1038|board} and {1.1057|board}, removing {27 %|board} of drag).",
    "Single-attempt noise and tool use: Grok 4.7 scored {1.115|board} on its first try (second overall) but {1.320|board} and {1.169|board} on repeats (ninth overall). Grok 4.7 Heavy with web search and code execution reached a {1.173|board} median versus {1.169|board} with plain text.",
    "Baselines and anti-cheat check: blind random search placed sixteenth of {23|board} ({10|board} attempts, median {1.236|board}). CMA-ES reached {1.093|curse} official drag after {2,048|curse} practice runs with {0.988|curse} rank correlation to the official judge, passing the best eight-run LLM attempts between {512 and 1,024|curse} runs.",
    "Physics benchmark and cross-GPU parity: cylinder drag {5.594|channel} and lift {0.0104|channel} at low Reynolds number, plus shedding peak drag {3.251|channel}, peak lift {0.992|channel} and Strouhal number {0.302|channel}. All {36|refereeT4} official trial values reproduced identically to four decimal places across GPUs, and browser WebGPU matched Python Warp on bare cargo ({1.5583 against 1.558|trial}).",
    "Throughput: {746 million|referee} cell updates per second on a laptop RTX 3050 ({27 times|referee} CPU) and {2,455 million|refereeT4} cell updates per second on a Tesla T4 in batches of {16|refereeT4}.",
  ],
  limits: [
    "Steady cylinder drag and peak drag sit just above the Schaefer and Turek bands cited in the repository. Lift, peak lift, and the Strouhal number fall inside those bands.",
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
      tr: "Tasarımcıya göre resmi medyan sürüklenme katsayısı, küçük olan daha iyi",
    },
    unit: { en: "drag coefficient", de: "Widerstandsbeiwert", tr: "sürüklenme katsayısı" },
    scale: "linear",
    reference: {
      value: 1.519,
      label: { en: "bare cargo (1.519)", de: "nackte Fracht (1,519)", tr: "çıplak yük (1,519)" },
    },
    data: [
      {
        name: {
          en: "CMA-ES (2,048 tries)",
          de: "CMA-ES (2.048 Versuche)",
          tr: "CMA-ES (2.048 deneme)",
        },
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
        name: { en: "Grok 4.7 (no tools)", de: "Grok 4.7 (ohne Tools)", tr: "Grok 4.7 (araçsız)" },
        value: 1.169,
        label: "1.169",
        source: "board",
      },
      {
        name: {
          en: "Grok 4.7 Heavy (tools)",
          de: "Grok 4.7 Heavy (Tools)",
          tr: "Grok 4.7 Heavy (araçlı)",
        },
        value: 1.173,
        label: "1.173",
        source: "board",
      },
      {
        name: { en: "Random search", de: "Zufallssuche", tr: "Rastgele arama" },
        value: 1.236,
        label: "1.236",
        source: "board",
      },
    ],
  },
  stack: ["Python", "NVIDIA Warp", "TypeScript", "WebGPU", "WGSL", "Lattice Boltzmann"],
  doi: "10.5281/zenodo.24893080",
};
