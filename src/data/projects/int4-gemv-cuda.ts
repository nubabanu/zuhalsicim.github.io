// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "int4-gemv-cuda";
const commit = "c14264bd7d73a6d208af86492a1f22070c13c40f";

export const int4GemvCuda: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "Unpacking 4-bit weights inside GPU registers runs 3.57× faster than fp16 cuBLAS.",
    de: "4-Bit-Gewichte direkt in GPU-Registern entpacken läuft 3,57-mal schneller als fp16-cuBLAS.",
    tr: "4-bit ağırlıkları GPU yazmaçlarında açmak fp16 cuBLAS'tan 3,57 kat daha hızlı çalışıyor.",
  },
  badge: { en: "3.57× faster", de: "3,57× schneller", tr: "3,57× daha hızlı" },
  summary: {
    en: "Hand-written CUDA 4-bit GEMV kernel for single-token decode: {2.91 to 3.57 times|blackwell} faster than fp16 cuBLAS on RTX PRO 6000 Blackwell, matching PyTorch tinygemm with {10 times|blackwell} lower numerical error.",
    de: "Handgeschriebener CUDA-4-Bit-GEMV-Kernel für Einzel-Token-Decode: {2,91- bis 3,57-mal|blackwell} schneller als fp16-cuBLAS auf RTX PRO 6000 Blackwell, auf Augenhöhe mit PyTorch tinygemm bei {10-mal|blackwell} kleinerem Rechenfehler.",
    tr: "Tek token decode için elle yazılmış CUDA 4-bit GEMV kerneli: RTX PRO 6000 Blackwell üzerinde fp16 cuBLAS'tan {2,91 ile 3,57 kat|blackwell} daha hızlı, PyTorch tinygemm hızında ve {10 kat|blackwell} daha düşük nümerik hatayla.",
  },
  question:
    "Single-token LLM decode reads every layer weight once for a single multiply-add, making it memory-bandwidth bound: how close to the DRAM ceiling can a custom CUDA 4-bit weight-only GEMV kernel get across Turing, Ampere and Blackwell GPUs?",
  answer:
    "Fusing 4-bit register unpacking directly into the dot product approaches the raw DRAM read ceiling and beats fp16 cuBLAS by roughly three times at batch one across Blackwell and Turing GPUs, while dequantizing to fp16 before cuBLAS loses badly to extra memory traffic. Accumulating in float32 matches PyTorch's bfloat16 tinygemm in throughput with an order of magnitude lower worst-case numerical error, and stays ahead of fp16 cuBLAS through small batches before Tensor Cores overtake FP32 cores.",
  analysis: [
    {
      label: "Format & kernel",
      detail:
        "Symmetric group-wise 4-bit weights (group size {128|blackwell} with float16 scales, {4.125 bits|blackwell} per weight): 128-bit coalesced loads unpack eight nibbles in registers via float32 mantissa bit operations and reduce across warps without writing dequantized weights to DRAM.",
    },
    {
      label: "Hardware & shapes",
      detail:
        "Tested on 7B and 70B layer shapes from batch {1 to 32|blackwell} across three GPU architectures with 1 Hz thermal and power telemetry: Blackwell sm_120 (RTX PRO 6000 Server, {96 GB|blackwell} GDDR7), Turing sm_75 (Tesla T4), and Ampere sm_86 (RTX 3050 Laptop).",
    },
    {
      label: "Cold-L2 timing",
      detail:
        "CUDA-graph replay ({50|blackwell} replays per shape and batch) cycling through {12 to 47|blackwell} distinct weight copies on Blackwell's {128 MB|blackwell} L2 cache so every launch streams from DRAM.",
    },
    {
      label: "Correctness & compiler",
      detail:
        "Checked against exact float64 reference products across aligned, non-template batch {3|blackwell}, and multi-slice batch {40|blackwell} shapes; CI compiles under nvcc 12.8 and nvcc 13.5 for sm_75, sm_80 and sm_90 with register-spill checks.",
    },
  ],
  results: [
    "Blackwell (RTX PRO 6000, {1,598 GB/s|blackwell} peak, {1,530 GB/s|blackwell} plain-read ceiling): {1,030 to 1,289 GB/s|blackwell} at batch {1|blackwell} ({2.91 to 3.57 times|blackwell} faster than fp16 cuBLAS at {1,301 to 1,435 GB/s|blackwell}), staying {1.28 to 1.53 times|blackwell} ahead through batch {8|blackwell} with p10 to p90 spread under {5.9 %|blackwell} across {96|blackwell} timed configurations ({28 to 48 C|blackwell}).",
    "Numerical accuracy vs PyTorch tinygemm: matches bfloat16 tinygemm throughput ({1,018 to 1,347 GB/s|blackwell}) with {10 times|blackwell} lower worst-case relative error against float64 ({2.16e-04 vs 2.14e-03|blackwell}).",
    "Turing (Tesla T4, {320 GB/s|t4} peak, {269 GB/s|t4} plain read, {48 to 62 C|t4}): {182 to 199 GB/s|t4} median ({2.78 to 2.99 times|t4} over fp16 cuBLAS, up to {259 GB/s|t4} before {70 W|t4} board power capping), whereas naive dequantize-then-cuBLAS drops to {19 to 20 GB/s|t4} ({0.29 to 0.30 times|t4}).",
    "Ampere laptop (RTX 3050): peak repetitions hit {155 to 169 GB/s|laptop} against a {167 GB/s|laptop} read ceiling, while {65 to 88 C|laptop} thermal throttling widened spreads up to {113 %|laptop}.",
    "Verification: {144|blackwell} correctness checks pass on Blackwell and Ampere ({112|t4} on T4), with {0|ci} register spills in CI.",
  ],
  limits: [
    "The kernel uses FP32 CUDA cores rather than Tensor Cores: once batch size passes {8|blackwell} on Blackwell (or {4|t4} on T4), Tensor-Core fp16 cuBLAS overtakes it ({0.50 to 0.69 times|blackwell} at batch {16|blackwell}), where a Tensor-Core W4A16 kernel such as Marlin is needed.",
    "Layers are timed in isolation on synthetic normal weights: kernel speed depends only on tensor shape and memory traffic, whereas real LLM outlier channels require activation-aware scaling to preserve model quality.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements.txt",
      "pytest && python scripts/compile_check.py",
      "python run_bench.py --out results/<gpu> && python -m w4.report results/<gpu>/results.json",
    ],
    note: "Unit tests, the CPU dry-run pipeline and nvcc 12.8 and nvcc 13.5 register and spill checks run in GitHub Actions without a GPU; standalone Colab notebooks reproduce the T4 and Blackwell runs end to end.",
  },
  sources: {
    blackwell: {
      label: "blackwell/results.json",
      url: pinned(repo, commit, "results/rtx-pro-6000-blackwell/results.json").url,
    },
    t4: {
      label: "t4/results.json",
      url: pinned(repo, commit, "results/t4/results.json").url,
    },
    laptop: {
      label: "rtx3050-laptop/results.json",
      url: pinned(repo, commit, "results/rtx3050-laptop/results.json").url,
    },
    ci: ciRun(repo, "46899191212"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Achieved DRAM bandwidth at batch 1 on 8192 × 8192, RTX PRO 6000 Blackwell",
      de: "Erreichte DRAM-Bandbreite bei Batch 1 auf 8192 × 8192, RTX PRO 6000 Blackwell",
      tr: "RTX PRO 6000 Blackwell üzerinde 8192 × 8192 ve batch 1 için ulaşılan DRAM bant genişliği",
    },
    unit: { en: "GB/s", de: "GB/s", tr: "GB/s" },
    scale: "linear",
    data: [
      {
        name: {
          en: "4-bit naive (dequant + cuBLAS)",
          de: "4-Bit naiv (Dequant + cuBLAS)",
          tr: "4-bit saf (dequant + cuBLAS)",
        },
        value: 215,
        label: "215",
        source: "blackwell",
      },
      {
        name: {
          en: "4-bit fused (this repo, 3.57x fp16)",
          de: "4-Bit fusioniert (3,57x fp16)",
          tr: "4-bit birleştirilmiş (3,57x fp16)",
        },
        value: 1289,
        label: "1,289",
        source: "blackwell",
      },
      {
        name: "4-bit torch tinygemm (bf16)",
        value: 1347,
        label: "1,347",
        source: "blackwell",
      },
      {
        name: "fp16 cuBLAS (torch.mm)",
        value: 1400,
        label: "1,400",
        source: "blackwell",
      },
      {
        name: {
          en: "plain read kernel (ceiling)",
          de: "reiner Lese-Kernel (Obergrenze)",
          tr: "saf okuma kerneli (tavan)",
        },
        value: 1530,
        label: "1,530",
        source: "blackwell",
      },
    ],
  },
  stack: ["CUDA C++", "PyTorch", "cuBLAS", "NumPy", "nvcc", "roofline analysis"],
};
