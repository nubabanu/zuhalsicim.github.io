// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "mixed-precision-stencils";
const commit = "66bf35b17b04ec55768904b55617fd1b894c3219";

export const mixedPrecisionStencils: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "Where float32 is safe in a climate-model-style stencil: it rounds away {84.5 %|diffusion} of the updates of a small perturbation on {288 K|diffusion}; storing the deviation instead fixes it.",
    de: "Wo float32 in einer Schablone wie im Klimamodell sicher ist: Es rundet {84,5 %|diffusion} der Updates einer kleinen Störung auf {288 K|diffusion} weg; die Abweichung zu speichern behebt das.",
  },
  question:
    "In a climate-model-style stencil, where is float32 safe, where does it break, and which mixed-precision fix restores the float64 answer, measured rather than assumed?",
  answer:
    "It breaks where a small increment is added to a large stored value. Diffusing {0.01 K|diffusion} on {288 K|diffusion}, {84.5 %|diffusion} of the float32 updates were rounded away entirely, and after {1,000 steps|diffusion} the error was {386 %|diffusion} of the perturbation. Storing the deviation from {288 K|diffusion} in float32 brings the error down to {0.325 %|diffusion} of the scheme's own discretisation error. Doing the step in float64 and storing the result in float32 does not help: it still lost {84.7 %|diffusion} of the updates.",
  measured: [
    "Three cases with an exact answer: tracer advection, diffusion of a small perturbation on a large background, and linear shallow-water gravity waves. Errors are measured against the exact solution of the discrete scheme, computed per Fourier mode, so rounding error is never measured against another run.",
    "Six precision variants share one time loop written in increment form, q + dq, so the one place where a small change meets a large stored value is a single addition.",
    "Each variant runs on {200|diffusion} random initial conditions for diffusion. Medians come with bootstrap intervals, and variants are compared with paired tests.",
    "The schemes converge at the orders theory predicts: {2.99, 2.01 and 2.00|verification} for advection, diffusion and shallow water. One kernel is also written in gt4py and checked against NumPy after every step.",
  ],
  limits: [
    "Linear cases with constant coefficients on a doubly periodic grid, not a full dynamical core. A nonlinear flux needs the reference state handled inside the flux; that is not tested.",
    "NumPy evaluates each expression as written. A compiled model with fused multiply-add may round differently. On Linux, CI checks the compiled gt4py backend against NumPy.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "python -m mpstencils.run --config configs/full.json",
      "pytest -q",
    ],
    note: "CPU only. The run rewrites the result files and the README tables. CI recounts every number in the README against the result files.",
  },
  sources: {
    diffusion: pinned(repo, commit, "results/diffusion.json"),
    verification: pinned(repo, commit, "results/verification.json"),
    portability: pinned(repo, commit, "results/portability.json"),
    ci: ciRun(repo, "46298125902"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "dots",
    title: {
      en: "Rounding error after the last step, as a multiple of the discretisation error",
      de: "Rundungsfehler nach dem letzten Schritt, als Vielfaches des Diskretisierungsfehlers",
    },
    unit: { en: "times the discretisation error", de: "mal Diskretisierungsfehler" },
    scale: "log",
    reference: {
      value: 1,
      label: {
        en: "as large as the discretisation error",
        de: "so groß wie der Diskretisierungsfehler",
      },
    },
    data: [
      { name: "f32", value: 6248, label: "6,248", source: "diffusion" },
      { name: "f32-state-f64-step", value: 6248, label: "6,248", source: "diffusion" },
      { name: "f32-kahan", value: 35.6, label: "35.6", source: "diffusion" },
      { name: "f64-state-f32-tend", value: 18.6, label: "18.6", source: "diffusion" },
      { name: "f32-perturbation", value: 0.00325, label: "0.00325", source: "diffusion" },
    ],
  },
  stack: ["Python", "NumPy", "SciPy", "gt4py", "numerical analysis"],
};
