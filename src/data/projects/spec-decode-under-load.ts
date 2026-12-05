// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "spec-decode-under-load";
const commit = "9f8854b01a647b90d284b97d26a42c684adc56ad";

export const specDecodeUnderLoad: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "When speculative decoding stops paying under vLLM load on an A100: EAGLE-3 doubles single-stream speed ({2.03 times|tables}) and pays up to {112|tables} requests in flight on MT-Bench, while a Qwen3-0.6B draft model slows every run ({0.39 to 0.94 times|tables}) despite the longest accepted drafts.",
    de: "Wann sich spekulatives Dekodieren unter vLLM-Last auf einer A100 nicht mehr lohnt: EAGLE-3 verdoppelt den Einzelstrom ({2,03-mal|tables}) und zahlt sich auf MT-Bench bis {112|tables} parallele Anfragen aus, während ein Qwen3-0.6B-Entwurfsmodell jeden Lauf bremst ({0,39- bis 0,94-mal|tables}), obwohl es die längsten Entwürfe trifft.",
  },
  question:
    "Speculative decoding speeds up one request on an idle GPU, where checking draft tokens is nearly free. Under concurrent vLLM load, rejected guesses take compute from other requests: at what concurrency does each drafter stop paying, and does speculation change greedy answers?",
  answer:
    "Across {82 runs|summary} on one NVIDIA A100-SXM4-40GB with Qwen3-8B in vLLM 0.33.0 ({0|tables} failed requests), BF16 EAGLE-3 with {3|tables} draft tokens reaches {154 tokens/s|tables} ({2.03 times|tables}) at {1|tables} request in flight on MT-Bench, stays ahead through {32|tables} ({3,007 tokens/s|tables}, {1.59 times|tables}), and crosses below baseline around {112|tables} in flight ({0.94 times|tables} at {128|tables}); trimming to {1|tables} draft token still wins at {128|tables} ({5,011 against 4,722 tokens/s|tables}, {1.06 times|tables}). Stacking FP8 weights with EAGLE-3 reaches {221 tokens/s|tables} ({4 ms|tables} median TPOT, {1.88 times|tables} over FP8 alone and {221 against 76 tokens/s|tables} over BF16) at {1|tables} in flight and stops paying around {50|tables} in flight ({28|tables} on Spider). Prompt n-gram lookup stops paying at {6 to 18|tables} in flight and drops to {0.46 times|tables} at {128|tables}, while the standalone Qwen3-0.6B draft model achieves the highest acceptance length ({3.22 tokens/step|tables} on Spider) yet runs at {0.39 to 0.94 times|tables} everywhere because three full draft-model passes raise median TTFT from {30 to 130 ms|tables}. With VLLM_BATCH_INVARIANT=1, EAGLE-3 matches baseline token for token on {1,034 of 1,034|tables} Spider questions at both {8 and 128|tables} in flight while keeping a {1.56 times|tables} speedup at {8|tables}.",
  measured: [
    "Target model Qwen3-8B in BF16 and official W8A16 FP8, compared across three drafters (prompt n-gram lookup, standalone Qwen3-0.6B, and RedHatAI's one-layer EAGLE-3 head), two workloads (all {1,034|tables} Spider dev SQL prompts and {80|tables} MT-Bench first turns) and four closed-loop concurrency levels ({1, 8, 32 and 128|tables} requests in flight), all greedy with prefix caching disabled.",
    "Per-run vLLM /metrics counters record drafted and accepted tokens by position; at load {1|tables}, client-side tokens per streamed piece independently confirm the engine step yield ({2.30 vs 2.29|tables} for BF16 EAGLE-3 and {1.16 vs 1.16|tables} for n-gram on MT-Bench).",
    "Token-for-token losslessness and SQL execution accuracy across {45|tables} scored Spider runs ({67.8 to 68.9 %|tables}, every paired sign test {p >= 0.180|tables}). Re-querying all {1,192|tables} non-batch-invariant splits found both competing tokens in the top {20|tables} every time ({499|tables} with logprob gap below {0.01|tables}, median gap {0.1250|tables}).",
    "Draft-length sweeps at {1, 3 and 5|tables} speculative tokens plus serving cost per million output tokens at {0.816 USD|tables} per A100 hour ({0.045 USD|tables} minimum for BF16 EAGLE-3 at {1|tables} draft token and {128|tables} in flight).",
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
    },
    unit: { en: "times baseline", de: "mal Baseline" },
    scale: "linear",
    reference: {
      value: 1,
      label: { en: "same as baseline", de: "wie Baseline" },
    },
    data: [
      {
        name: { en: "EAGLE-3 (k=3), 1 in flight", de: "EAGLE-3 (k=3), Last 1" },
        value: 2.03,
        label: "2.03x",
        source: "tables",
      },
      {
        name: { en: "EAGLE-3 (k=3), 8 in flight", de: "EAGLE-3 (k=3), Last 8" },
        value: 1.86,
        label: "1.86x",
        source: "tables",
      },
      {
        name: { en: "EAGLE-3 (k=3), 32 in flight", de: "EAGLE-3 (k=3), Last 32" },
        value: 1.59,
        label: "1.59x",
        source: "tables",
      },
      {
        name: { en: "EAGLE-3 (k=3), 128 in flight", de: "EAGLE-3 (k=3), Last 128" },
        value: 0.94,
        label: "0.94x",
        source: "tables",
      },
      {
        name: { en: "EAGLE-3 (k=1), 128 in flight", de: "EAGLE-3 (k=1), Last 128" },
        value: 1.06,
        label: "1.06x",
        source: "tables",
      },
      {
        name: { en: "Qwen3-0.6B draft, 1 in flight", de: "Qwen3-0.6B-Draft, Last 1" },
        value: 0.62,
        label: "0.62x",
        source: "tables",
      },
    ],
  },
  stack: ["Python", "vLLM", "EAGLE-3", "FP8", "NVIDIA A100", "SQLite"],
};
