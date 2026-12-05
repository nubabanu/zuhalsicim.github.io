// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "int4-gemv-cuda";
const commit = "c14264bd7d73a6d208af86492a1f22070c13c40f";

export const int4GemvCuda: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "Hand-written CUDA 4-bit GEMV kernel for single-token LLM decode: {1,030 to 1,289 GB/s|blackwell} on RTX PRO 6000 Blackwell ({2.91 to 3.57 times|blackwell} faster than fp16 cuBLAS), matching PyTorch tinygemm with {10 times|blackwell} lower numerical error.",
    de: "Handgeschriebener CUDA-4-Bit-GEMV-Kernel für Einzel-Token-LLM-Decode: {1.030 bis 1.289 GB/s|blackwell} auf RTX PRO 6000 Blackwell ({2,91- bis 3,57-mal|blackwell} schneller als fp16-cuBLAS), auf Augenhöhe mit PyTorch tinygemm bei {10-mal|blackwell} kleinerem Rechenfehler.",
  },
  question:
    "Single-token LLM decode reads every layer weight once for a single multiply-add, making it memory-bandwidth bound: how close to the DRAM ceiling can a custom CUDA 4-bit weight-only GEMV kernel get across Turing, Ampere and Blackwell GPUs?",
  answer:
    "On an NVIDIA RTX PRO 6000 Blackwell Server Edition ({96 GB|blackwell} GDDR7, {1,598 GB/s|blackwell} theoretical peak, {1,530 GB/s|blackwell} plain-read ceiling), the fused 4-bit kernel reaches {1,030 to 1,289 GB/s|blackwell} at batch {1|blackwell} across 7B and 70B layer shapes: {2.91 to 3.57 times|blackwell} faster than fp16 cuBLAS ({1,301 to 1,435 GB/s|blackwell}), matching PyTorch's bfloat16 tinygemm ({1,018 to 1,347 GB/s|blackwell}) with {10 times|blackwell} lower worst-case relative error ({2.16e-04 vs 2.14e-03|blackwell} against float64), and staying {1.28 to 1.53 times|blackwell} ahead of fp16 cuBLAS through batch {8|blackwell}. On a Tesla T4 ({320 GB/s|t4} peak, {269 GB/s|t4} plain read), it reaches {182 to 199 GB/s|t4} median ({2.78 to 2.99 times|t4} over fp16 cuBLAS, up to {259 GB/s|t4} before {70 W|t4} board power capping), while dequantizing to fp16 before cuBLAS drops to {19 to 20 GB/s|t4} ({0.29 to 0.30 times|t4}).",
  measured: [
    "Symmetric 4-bit group-wise format (group size {128|blackwell} with float16 scales, {4.125 bits|blackwell} per weight): 128-bit coalesced loads unpack eight nibbles in registers via float32 mantissa bit operations, accumulate dot products in float32, and reduce across warps without writing dequantized weights to global memory.",
    "Cold-L2 CUDA-graph timing ({50|blackwell} replays per shape and batch from {1 to 32|blackwell}), cycling through {12 to 47|blackwell} distinct weight copies on Blackwell's {128 MB|blackwell} L2 cache so every launch streams weights from GDDR7 (p10 to p90 spread under {5.9 %|blackwell} across all {96|blackwell} timed configurations).",
    "Three GPU architectures logged once per second during execution: Blackwell sm_120 (RTX PRO 6000 Server, {28 to 48 C|blackwell}), Turing sm_75 (Tesla T4, {48 to 62 C|t4}), and Ampere sm_86 (RTX 3050 Laptop, where {65 to 88 C|laptop} thermal throttling widened p10 to p90 spreads up to {113 %|laptop} while peak repetitions hit {155 to 169 GB/s|laptop} against a {167 GB/s|laptop} read ceiling).",
    "All {144|blackwell} correctness checks on Blackwell and Ampere ({112|t4} on T4, which lacks sm_80 tinygemm) pass against exact float64 reference products, including non-template batch {3|blackwell} and multi-slice batch {40|blackwell}; CI compiles kernels under nvcc 12.8 and nvcc 13.5 for sm_75, sm_80 and sm_90 with {0|ci} register spills.",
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
    },
    unit: { en: "GB/s", de: "GB/s" },
    scale: "linear",
    data: [
      {
        name: { en: "4-bit naive (dequant + cuBLAS)", de: "4-Bit naiv (Dequant + cuBLAS)" },
        value: 215,
        label: "215",
        source: "blackwell",
      },
      {
        name: { en: "4-bit fused (this repo, 3.57x fp16)", de: "4-Bit fusioniert (3,57x fp16)" },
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
        name: { en: "plain read kernel (ceiling)", de: "reiner Lese-Kernel (Obergrenze)" },
        value: 1530,
        label: "1,530",
        source: "blackwell",
      },
    ],
  },
  stack: ["CUDA C++", "PyTorch", "cuBLAS", "NumPy", "nvcc", "roofline analysis"],
};
