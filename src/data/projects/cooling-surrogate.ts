// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "cooling-surrogate";
const commit = "b345d258e6c71d80317ef280a71a3ebc0e884cf0";

export const coolingSurrogate: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "The int8 copy passed its accuracy gates, then failed a physics check on 749 of 1,000 cases.",
    de: "Die int8-Kopie bestand ihre Genauigkeits-Gates und verfehlte dann einen Physik-Check in 749 von 1.000 Fällen.",
    tr: "int8 kopyası doğruluk kapılarını geçti, sonra 1.000 vakanın 749'unda bir fizik kontrolünden kaldı.",
  },
  badge: {
    en: "749 / 1,000 blocked",
    de: "749 / 1.000 gestoppt",
    tr: "749 / 1.000 engellendi",
  },
  summary: {
    en: "A neural surrogate for a cooling solver I verified against the exact solution: {0.055 %|evaluation} mean error at {1,266 times|speed} the speed, behind a physics-checked release gate.",
    de: "Ein neuronales Surrogat für einen Abkühl-Solver, den ich gegen die exakte Lösung geprüft habe: {0,055 %|evaluation} mittlerer Fehler bei {1.266-facher|speed} Geschwindigkeit, hinter einem Release-Gate mit Physik-Checks.",
    tr: "Tam çözüme karşı doğruladığım bir soğuma solverı için nöral surrogate: {1.266 kat|speed} hızda {%0,055|evaluation} ortalama hata, fizik kontrollü bir release gate arkasında.",
  },
  question:
    "Can a neural surrogate stand in for a verified physics solver, and will the release gate stop a copy that should not ship?",
  answer:
    "Yes inside its training box: the float32 surrogate matches the verified heat solver closely while running orders of magnitude faster on a single CPU thread. Just as important, the physics release gate caught what the accuracy thresholds missed: an int8 quantized copy passed both error thresholds yet failed a physics check on most test cases, so the gate blocked it and kept production on float32. Most of those failures are the coolest point leaving the wall face, not energy balance.",
  analysis: [
    {
      label: "Physics & solver",
      detail:
        "1D finite-volume heat solver across half the mould wall with Crank-Nicolson time stepping and enthalpy-based latent heat of crystallisation, verified against the exact analytical series solution without latent heat.",
    },
    {
      label: "Dataset & lineage",
      detail:
        "{6,500|dataset} solver runs with every array hashed using SHA-256, tying each trained model version back to its exact dataset.",
    },
    {
      label: "Physics release gate",
      detail:
        "Judges upper {95 %|gate} interval bounds rather than point estimates across cooling-time error, profile error, and five physical laws: temperature bounds, monotone cooling, coolest at the wall face, energy balance, and ejection at the predicted time.",
    },
    {
      label: "Safe serving fallback",
      detail:
        "A FastAPI service routes inputs outside the training box, or any prediction failing a physics check, back to the exact solver while a background monitor re-runs logged samples.",
    },
  ],
  results: [
    "Accuracy and speed (float32, promoted): {0.055 %|evaluation} mean cooling-time error ({95 % interval 0.052 to 0.058 %|evaluation}) at {0.271 ms against 0.342 s|speed} for the solver, a {1,266 times|speed} single-thread speedup with only {1 of 1,000|evaluation} physics-check failures.",
    "Quantization failure caught by gate: the int8 copy passed both accuracy thresholds yet failed a physics check in {749 of 1,000|evaluation} test cases and was blocked; an under-trained quick variant failed in {1,000 of 1,000|evaluation} cases. Of the int8 failures, {677|evaluation} are a coolest point away from the wall face, {272|evaluation} are temperature bounds, and energy balance fails {6|evaluation} times.",
    "Solver verification: converges to the exact analytical series solution at order {2.02|solver}.",
  ],
  limits: [
    "The accuracy thresholds the int8 copy passed are loose beside the float32 model: the cooling-time percentile the gate checks must stay under {2 %|gate}, and the mean field RMSE under {1.5 K|gate}.",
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
      tr: "Model sürümüne göre fizik kontrolünü geçemeyen test vakaları",
    },
    unit: { en: "of 1,000 cases", de: "von 1.000 Fällen", tr: "1.000 vakadan" },
    scale: "linear",
    data: [
      { name: "v1 float32, promoted", value: 1, label: "1", source: "evaluation" },
      { name: "v3 int8, blocked", value: 749, label: "749", source: "evaluation" },
      { name: "v2 quick, blocked", value: 1000, label: "1,000", source: "evaluation" },
    ],
  },
  stack: ["Python", "PyTorch", "MLflow", "FastAPI", "NumPy", "SciPy", "Docker"],
  doi: "10.5281/zenodo.24948715",
};
