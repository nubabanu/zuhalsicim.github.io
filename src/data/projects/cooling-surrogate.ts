// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "cooling-surrogate";
const commit = "b345d258e6c71d80317ef280a71a3ebc0e884cf0";

export const coolingSurrogate: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "A neural surrogate for a cooling solver I verified against the exact solution: {0.055 %|evaluation} mean error at {1,266 times|speed} the speed, behind a physics-checked release gate.",
    de: "Ein neuronales Surrogat für einen Abkühl-Solver, den ich gegen die exakte Lösung geprüft habe: {0,055 %|evaluation} mittlerer Fehler bei {1.266-facher|speed} Geschwindigkeit, hinter einem Release-Gate mit Physik-Checks.",
  },
  question:
    "Can a neural surrogate stand in for a verified physics solver, and will the release gate stop a copy that should not ship?",
  answer:
    "Inside its training box the surrogate gets the cooling time of a moulded part within {0.055 %|evaluation} on average ({95 % interval 0.052 to 0.058 %|evaluation}), and one request takes {0.271 ms against 0.342 s|speed} for the solver: {1,266 times|speed} faster on one CPU thread. Its int8 copy passed both error thresholds and still failed a physics check in {749 of 1,000|evaluation} test cases, so the gate blocked it and production stayed on float32.",
  measured: [
    "The solver: finite volumes across half the wall, Crank-Nicolson in time, latent heat of crystallisation as an enthalpy. Without latent heat the problem has an exact series solution, and the solver converges to it at order {2.02|solver}.",
    "The dataset: {6,500|dataset} solver runs, every array hashed with SHA-256, so each model version knows exactly which data it saw.",
    "The gate judges the upper end of each {95 %|gate} interval, not the point estimate: cooling-time error, profile error, and five physics checks (bounds, monotone cooling, coolest at the face, energy balance, ejection at the predicted time).",
    "A FastAPI service sends inputs outside the training box, or answers that fail a physics check, to the solver instead. A monitor reads the request log and re-runs a sample with the solver.",
  ],
  limits: [
    "One-dimensional physics with constant material properties. The point is the machinery around the model; an exact answer lets every number be checked.",
    "The speed-up is against this repository's Python solver on one CPU thread, not against a production solver.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "python -m cooling_surrogate.pipeline --config configs/full.json",
      "python scripts/make_tables.py",
      "pytest -q",
    ],
    note: "CPU only. CI runs the tests, checks the README tables against the result files, runs the pipeline on a tiny config, builds the image and sends it one request inside and one outside the training box.",
  },
  sources: {
    evaluation: pinned(repo, commit, "results/evaluation.json"),
    speed: pinned(repo, commit, "results/speed.json"),
    gate: pinned(repo, commit, "results/gate-v3.json"),
    solver: pinned(repo, commit, "results/solver-verification.json"),
    dataset: pinned(repo, commit, "results/dataset.json"),
    ci: ciRun(repo, "46297974432"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Test cases failing a physics check, per model version",
      de: "Testfälle mit verletztem Physik-Check, je Modellversion",
    },
    unit: { en: "of 1,000 cases", de: "von 1.000 Fällen" },
    scale: "linear",
    data: [
      { name: "v1 float32, promoted", value: 1, label: "1", source: "evaluation" },
      { name: "v3 int8, blocked", value: 749, label: "749", source: "evaluation" },
      { name: "v2 quick, blocked", value: 1000, label: "1,000", source: "evaluation" },
    ],
  },
  stack: ["Python", "PyTorch", "MLflow", "FastAPI", "NumPy", "SciPy", "Docker"],
};
