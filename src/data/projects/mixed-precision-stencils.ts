// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "mixed-precision-stencils";
const commit = "66bf35b17b04ec55768904b55617fd1b894c3219";

export const mixedPrecisionStencils: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "On a 288 K background, float32 erased 84.5 % of the updates of a 0.01 K bump. This is a diffusion stencil, not a climate model.",
    de: "Auf einem 288-K-Hintergrund löschte float32 84,5 % der Updates eines 0,01-K-Stoßes. Das ist eine Diffusionsschablone, kein Klimamodell.",
    tr: "288 K arka plan üzerinde float32, 0,01 K'lik bir artışın güncellemelerinin %84,5'ini sildi. Bu bir iklim modeli değil, difüzyon stencil'i.",
  },
  badge: {
    en: "84.5 % erased → fixed",
    de: "84,5 % gelöscht → behoben",
    tr: "%84,5 silindi → düzeltildi",
  },
  summary: {
    en: "Where float32 is safe in a climate-model-style stencil: it rounds away {84.5 %|diffusion} of the updates of a small perturbation on {288 K|diffusion}; storing the deviation instead fixes it.",
    de: "Wo float32 in einer Schablone wie im Klimamodell sicher ist: Es rundet {84,5 %|diffusion} der Updates einer kleinen Störung auf {288 K|diffusion} weg; die Abweichung zu speichern behebt das.",
    tr: "İklim modeli tarzı bir stencil'de float32 nerede güvenli: {288 K|diffusion} üzerindeki küçük bir sapmanın güncellemelerinin {%84,5'ini|diffusion} sıfıra yuvarlıyor; bunun yerine sapmayı saklamak sorunu çözüyor.",
  },
  question:
    "In a climate-model-style stencil, where is float32 safe, where does it break, and which mixed-precision fix restores the float64 answer, measured rather than assumed?",
  answer:
    "Single-precision float32 fails whenever a small tendency update is added to a large stored background state, because most small increments round straight to zero. Computing the step in float64 while keeping the stored state in float32 does not fix it; storing only the perturbation around the reference background in float32 restores float64 accuracy well below the scheme's own discretisation error.",
  analysis: [
    {
      label: "Test cases",
      detail:
        "Three linear PDE stencils on a doubly periodic grid with exact analytical Fourier solutions: tracer advection, diffusion of a small {0.01 K|diffusion} perturbation on a {288 K|diffusion} background, and linear shallow-water gravity waves.",
    },
    {
      label: "Precision variants",
      detail:
        "Six variants share one increment time loop (q + dq) so the rounding bottleneck sits at a single addition: pure float32, float64 step with float32 state, float32 Kahan summation, float64 state with float32 tendency, float32 perturbation storage, and float64 baseline.",
    },
    {
      label: "Exact reference & sampling",
      detail:
        "Errors are computed per Fourier mode against the exact discrete solution rather than another numerical run. Diffusion runs across {200|diffusion} random initial conditions with paired bootstrap tests.",
    },
    {
      label: "Portability check",
      detail:
        "One stencil kernel is also implemented in gt4py and checked step by step against NumPy in CI.",
    },
  ],
  results: [
    "Silent update loss: diffusing {0.01 K|diffusion} on {288 K|diffusion}, pure float32 rounded away {84.5 %|diffusion} of updates and reached {386 %|diffusion} perturbation error after {1,000 steps|diffusion} ({6,248 times|diffusion} the scheme's discretisation error).",
    "Failed partial fix: computing the step in float64 while storing the state in float32 still lost {84.7 %|diffusion} of updates and stayed at {6,248 times|diffusion} the discretisation error.",
    "Working fix: storing the deviation from {288 K|diffusion} in float32 cut rounding error to {0.325 %|diffusion} of the discretisation error (compared with {35.6 times|diffusion} for Kahan summation and {18.6 times|diffusion} for float64 state with float32 tendencies).",
    "Scheme verification: observed convergence orders matched theory at {2.99, 2.01 and 2.00|verification} for advection, diffusion and shallow water.",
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
      tr: "Son adımdan sonraki yuvarlama hatası, ayrıklaştırma hatasının katı olarak",
    },
    unit: {
      en: "times the discretisation error",
      de: "mal Diskretisierungsfehler",
      tr: "ayrıklaştırma hatası katı",
    },
    scale: "log",
    reference: {
      value: 1,
      label: {
        en: "as large as the discretisation error",
        de: "so groß wie der Diskretisierungsfehler",
        tr: "ayrıklaştırma hatası kadar büyük",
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
  doi: "10.5281/zenodo.24948705",
};
