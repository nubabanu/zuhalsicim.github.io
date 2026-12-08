// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "spec-decode-under-load";
const commit = "9f8854b01a647b90d284b97d26a42c684adc56ad";

export const specDecodeUnderLoad: Project = {
  slug: repo,
  area: "llm",
  commit,
  hook: {
    en: "BF16 EAGLE-3 with 3 draft tokens slows past about 112 requests on MT-Bench. One draft token still wins at 128.",
    de: "BF16-EAGLE-3 mit 3 Entwurfs-Tokens bremst auf MT-Bench ab etwa 112 Anfragen. Ein Entwurfs-Token gewinnt noch bei 128.",
    tr: "3 taslak token'lı BF16 EAGLE-3, MT-Bench'te yaklaşık 112 istekten sonra yavaşlatıyor. Tek taslak token 128'de hâlâ kazanıyor.",
  },
  badge: {
    en: "MT-Bench, 3 drafts, ~112",
    de: "MT-Bench, 3 Entwürfe, ~112",
    tr: "MT-Bench, 3 taslak, ~112",
  },
  summary: {
    en: "When speculative decoding stops paying under vLLM load on an A100: BF16 EAGLE-3 with {3|tables} draft tokens doubles single-stream speed on MT-Bench ({2.03 times|tables}) and stays ahead until about {112|tables} requests in flight. With {1|tables} draft token it still wins at {128|tables}. A standalone Qwen3-0.6B draft model slows every run.",
    de: "Wann sich spekulatives Dekodieren unter vLLM-Last auf einer A100 nicht mehr lohnt: BF16-EAGLE-3 mit {3|tables} Entwurfs-Tokens verdoppelt auf MT-Bench den Einzelstrom ({2,03-mal|tables}) und bleibt bis etwa {112|tables} parallele Anfragen schneller. Mit {1|tables} Entwurfs-Token gewinnt es noch bei {128|tables}. Ein eigenständiges Qwen3-0.6B-Draft-Modell bremst jeden Lauf.",
    tr: "Bir A100 üzerinde vLLM yükü altında speculative decoding ne zaman avantajını yitiriyor: {3|tables} taslak token'lı BF16 EAGLE-3, MT-Bench'te tek akış hızını ikiye katlıyor ({2,03 kat|tables}) ve yaklaşık {112|tables} eşzamanlı isteğe kadar önde kalıyor. {1|tables} taslak token ile {128|tables} yükte hâlâ kazanıyor. Ayrı bir Qwen3-0.6B taslak modeli ise her koşuyu yavaşlatıyor.",
  },
  question:
    "Speculative decoding speeds up one request on an idle GPU, where checking draft tokens is nearly free. Under concurrent vLLM load, rejected guesses take compute from other requests: at what concurrency does each drafter stop paying, and does speculation change greedy answers?",
  answer:
    "Lightweight single-layer EAGLE-3 drafts double single-stream throughput and remain faster than baseline deep into concurrent load, whereas shortening the draft length extends the break-even point further. Prompt n-gram lookup loses its advantage at low concurrency, and a standalone Qwen3-0.6B draft model slows every load level despite high acceptance because extra draft passes inflate latency. With batch-invariant scheduling enabled, EAGLE-3 reproduces greedy baseline answers token for token.",
  analysis: [
    {
      label: "Models & drafters",
      detail:
        "Qwen3-8B in BF16 and official W8A16 FP8 on one NVIDIA A100-SXM4-40GB in vLLM 0.33.0 ({82 runs|summary}, {0|tables} failed requests), comparing prompt n-gram lookup, standalone Qwen3-0.6B, and RedHatAI's one-layer EAGLE-3 head across draft lengths {1, 3 and 5|tables}.",
    },
    {
      label: "Workloads & load sweep",
      detail:
        "Two contrasting workloads (all {1,034|tables} Spider dev SQL prompts and {80|tables} MT-Bench first turns) tested at four closed-loop concurrency levels ({1, 8, 32 and 128|tables} requests in flight), greedy with prefix caching off.",
    },
    {
      label: "Telemetry & losslessness",
      detail:
        "Per-position draft acceptance logged from vLLM /metrics and cross-checked against client streamed chunks. Greedy token-for-token losslessness and SQL execution accuracy are audited both with and without VLLM_BATCH_INVARIANT=1, plus serving cost at {0.816 USD|tables} per A100 hour.",
    },
  ],
  results: [
    "BF16 EAGLE-3 on MT-Bench: {154 tokens/s|tables} ({2.03 times|tables}) at {1|tables} in flight and {3,007 tokens/s|tables} ({1.59 times|tables}) at {32|tables}, crossing below baseline around {112|tables} ({0.94 times|tables} at {128|tables}). Trimming to {1|tables} draft token still wins at {128|tables} ({5,011 against 4,722 tokens/s|tables}, {1.06 times|tables}, {0.045 USD|tables} per million output tokens).",
    "FP8 + EAGLE-3: hits {221 tokens/s|tables} ({4 ms|tables} median TPOT, {1.88 times|tables} over FP8 alone and {221 against 76 tokens/s|tables} over BF16) at {1|tables} in flight, stopping around {50|tables} in flight ({28|tables} on Spider).",
    "Other drafters: prompt n-gram lookup crosses below baseline at {6 to 18|tables} in flight ({0.46 times|tables} at {128|tables}); standalone Qwen3-0.6B reaches the highest acceptance ({3.22 tokens/step|tables} on Spider) yet runs at {0.39 to 0.94 times|tables} everywhere as three draft passes lift median TTFT from {30 to 130 ms|tables}.",
    "Losslessness & telemetry check: with VLLM_BATCH_INVARIANT=1, EAGLE-3 matches baseline on {1,034 of 1,034|tables} Spider questions at both {8 and 128|tables} in flight ({1.56 times|tables} speedup at {8|tables}). Across {45|tables} scored Spider runs, SQL accuracy stayed {67.8 to 68.9 %|tables} (all paired sign tests {p >= 0.180|tables}); every one of {1,192|tables} non-batch-invariant splits kept both competing tokens in the top {20|tables} ({499|tables} with logprob gap under {0.01|tables}, median {0.1250|tables}), and client chunk yields matched engine metrics ({2.30 vs 2.29|tables} for EAGLE-3, {1.16 vs 1.16|tables} for n-gram at load {1|tables}).",
  ],
  limits: [
    "One GPU (NVIDIA A100-SXM4-40GB, sm_80), one model family (Qwen3-8B) and vLLM 0.33.0. On Hopper or Blackwell GPUs with native FP8 Tensor Cores, high-concurrency FP8 prefill scales further than Ampere's weight-only W8A16 Marlin path.",
    "Greedy decoding only, and first turns only on MT-Bench; sampling with nonzero temperature changes acceptance rates, and multi-turn chat with prefix caching alters prefill cost.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "pytest && bash run/dry_run.sh",
      "python -m sdload.analyze results/a100 --price-per-hour 0.816 --currency USD --out results/a100/report",
    ],
    note: "The test suite and mock-engine dry run need no GPU and run in CI on every push. Rebuilding the tables and SVG charts from the {82|summary} committed A100 run files takes a few seconds on CPU; full GPU campaign scripts live in run/.",
  },
  sources: {
    tables: {
      label: "a100/report/tables.md",
      url: pinned(repo, commit, "results/a100/report/tables.md").url,
    },
    summary: {
      label: "a100/report/summary.json",
      url: pinned(repo, commit, "results/a100/report/summary.json").url,
    },
    env: {
      label: "a100/env.json",
      url: pinned(repo, commit, "results/a100/env.json").url,
    },
    ci: ciRun(repo, "46935610891"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "MT-Bench output throughput speedup vs BF16 baseline, Qwen3-8B on A100",
      de: "MT-Bench-Durchsatzfaktor gegenüber BF16-Baseline, Qwen3-8B auf A100",
      tr: "BF16 baseline'a göre MT-Bench çıktı hızlanması, A100 üzerinde Qwen3-8B",
    },
    unit: { en: "times baseline", de: "mal Baseline", tr: "baseline katı" },
    scale: "linear",
    reference: {
      value: 1,
      label: { en: "same as baseline", de: "wie Baseline", tr: "baseline ile aynı" },
    },
    data: [
      {
        name: {
          en: "EAGLE-3 (k=3), 1 in flight",
          de: "EAGLE-3 (k=3), Last 1",
          tr: "EAGLE-3 (k=3), yük 1",
        },
        value: 2.03,
        label: "2.03x",
        source: "tables",
      },
      {
        name: {
          en: "EAGLE-3 (k=3), 8 in flight",
          de: "EAGLE-3 (k=3), Last 8",
          tr: "EAGLE-3 (k=3), yük 8",
        },
        value: 1.86,
        label: "1.86x",
        source: "tables",
      },
      {
        name: {
          en: "EAGLE-3 (k=3), 32 in flight",
          de: "EAGLE-3 (k=3), Last 32",
          tr: "EAGLE-3 (k=3), yük 32",
        },
        value: 1.59,
        label: "1.59x",
        source: "tables",
      },
      {
        name: {
          en: "EAGLE-3 (k=3), 128 in flight",
          de: "EAGLE-3 (k=3), Last 128",
          tr: "EAGLE-3 (k=3), yük 128",
        },
        value: 0.94,
        label: "0.94x",
        source: "tables",
      },
      {
        name: {
          en: "EAGLE-3 (k=1), 128 in flight",
          de: "EAGLE-3 (k=1), Last 128",
          tr: "EAGLE-3 (k=1), yük 128",
        },
        value: 1.06,
        label: "1.06x",
        source: "tables",
      },
      {
        name: {
          en: "Qwen3-0.6B draft, 1 in flight",
          de: "Qwen3-0.6B-Draft, Last 1",
          tr: "Qwen3-0.6B draft, yük 1",
        },
        value: 0.62,
        label: "0.62x",
        source: "tables",
      },
    ],
  },
  stack: ["Python", "vLLM", "EAGLE-3", "FP8", "NVIDIA A100", "SQLite"],
};
