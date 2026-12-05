// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "differentiable-optics";
const commit = "67acc88245b52a979da41faf0376f1f2381d109a";

export const differentiableOptics: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "Wave propagation in JAX that matches the exact Gaussian beam to {8.43e-16|verification} in float64, then designs phase masks by gradient.",
    de: "Wellenausbreitung in JAX, die den exakten Gauß-Strahl in float64 auf {8,43e-16|verification} trifft und dann Phasenmasken per Gradient entwirft.",
  },
  question:
    "Can I write a wave-optics simulator in JAX that is right to round-off, and is its gradient worth having?",
  answer:
    "Yes to both, while the sampling conditions hold. Against the exact Gaussian beam the propagator is off by at most {8.43e-16|verification} in float64 (relative L2 error). Designing a top-hat phase mask with jax.grad brings the RMS error inside the target to {0.0735, against 0.196|design} for Gerchberg-Saxton (medians over {10 starts|design}, lower in {10 of 10|design}). Gerchberg-Saxton still puts slightly more light into the target, {95.2 % against 93.1 %|design}.",
  measured: [
    "The angular spectrum method propagates a scalar field through free space; a split-step method handles a graded-index medium. Each part is checked against an exact answer.",
    "The Gaussian-beam formula is itself only paraxial, so for the exact propagator I derived the first correction and checked it by quadrature in two different variables.",
    "Where the sampling window is too small, the error equals what the periodic FFT predicts, so the failures are understood, not just observed.",
    "The design runs both methods from the same random starts on the same targets, and pairs them per start.",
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
    },
    unit: { en: "RMS error", de: "RMS-Fehler" },
    scale: "linear",
    data: [
      { name: "jax.grad (Adam)", value: 0.0735, label: "0.0735", source: "design" },
      { name: "Gerchberg-Saxton", value: 0.196, label: "0.196", source: "design" },
    ],
  },
  stack: ["Python", "JAX", "NumPy", "SciPy", "Fourier optics"],
};
