// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "differentiable-optics";
const commit = "67acc88245b52a979da41faf0376f1f2381d109a";

export const differentiableOptics: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "Sculpting a laser beam by letting gradients flow straight through wave optics.",
    de: "Laserlicht formen, indem Gradienten direkt durch die Wellenoptik fließen.",
    tr: "Gradyanları doğrudan dalga optiğinden geçirerek lazer ışını şekillendirme.",
  },
  badge: { en: "8.43e-16 exact", de: "8,43e-16 exakt", tr: "8,43e-16 kesin" },
  summary: {
    en: "Wave propagation in JAX that matches the exact Gaussian beam to {8.43e-16|verification} in float64, then designs phase masks by gradient.",
    de: "Wellenausbreitung in JAX, die den exakten Gauß-Strahl in float64 auf {8,43e-16|verification} trifft und dann Phasenmasken per Gradient entwirft.",
    tr: "JAX içinde float64'te tam Gauss ışınıyla {8,43e-16|verification} hassasiyetinde örtüşen dalga yayılımı, ardından gradyanla faz maskesi tasarımı.",
  },
  question:
    "Can I write a wave-optics simulator in JAX that is right to round-off, and is its gradient worth having?",
  answer:
    "Yes to both while the sampling conditions hold: the JAX propagator matches the exact analytical Gaussian beam to float64 round-off, and optimising phase masks through jax.grad cuts target RMS error sharply compared with Gerchberg-Saxton from every random start. Gerchberg-Saxton still puts slightly more total energy inside the target region, making the trade-off explicit.",
  analysis: [
    {
      label: "Propagators",
      detail:
        "Scalar monochromatic wave propagation in JAX: angular spectrum method for free space and split-step propagation for a graded-index medium, each verified against an exact analytical solution.",
    },
    {
      label: "Non-paraxial reference",
      detail:
        "Because the standard Gaussian-beam formula is itself paraxial, the exact propagator is verified using a derived first-order correction cross-checked by numerical quadrature in two coordinate variables.",
    },
    {
      label: "Aliasing diagnosis",
      detail:
        "When the sampling window is narrowed too far, measured error matches periodic FFT wrap-around predictions so failure boundaries are analytically understood.",
    },
    {
      label: "Inverse-design setup",
      detail:
        "Top-hat phase-mask design compares jax.grad (Adam) against classic Gerchberg-Saxton paired from the same {10|design} random initialisations on identical targets.",
    },
  ],
  results: [
    "Forward-model accuracy: relative L2 error against the exact Gaussian beam is at most {8.43e-16|verification} in float64.",
    "Phase-mask uniformity: jax.grad reaches a median target RMS error of {0.0735, against 0.196|design} for Gerchberg-Saxton across {10 starts|design}, winning in {10 of 10|design} paired runs.",
    "Energy efficiency trade-off: Gerchberg-Saxton places slightly more total intensity inside the target window ({95.2 % against 93.1 %|design}).",
  ],
  limits: [
    "Scalar, monochromatic waves only, with an ideal phase-only mask. No polarisation.",
    "Gradient descent optimises the reported metrics directly and Gerchberg-Saxton does not, so the RMS comparison favours gradient descent by construction. The loss weights were fixed before the run.",
    "CPU only. GPU throughput was not measured.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "python -m scripts.run_verification",
      "python -m scripts.run_design",
      "python scripts/make_tables.py",
    ],
    note: "CI recomputes every case on each push and fails if the README and the result files disagree.",
  },
  sources: {
    verification: pinned(repo, commit, "results/verification.json"),
    design: pinned(repo, commit, "results/design.json"),
    ci: ciRun(repo, "46298270280"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Top-hat design: RMS error inside the target, median over the starts",
      de: "Top-Hat-Entwurf: RMS-Fehler im Zielbereich, Median über die Starts",
      tr: "Top-hat tasarımı: hedef içindeki RMS hatası, başlangıçların medyanı",
    },
    unit: { en: "RMS error", de: "RMS-Fehler", tr: "RMS hatası" },
    scale: "linear",
    data: [
      { name: "jax.grad (Adam)", value: 0.0735, label: "0.0735", source: "design" },
      { name: "Gerchberg-Saxton", value: 0.196, label: "0.196", source: "design" },
    ],
  },
  stack: ["Python", "JAX", "NumPy", "SciPy", "Fourier optics"],
  doi: "10.5281/zenodo.24948713",
};
