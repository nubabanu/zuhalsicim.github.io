// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "how-many-questions";
const commit = "bed5017c929189a2264a329f20e1d7f5d530ce98";

export const howManyQuestions: Project = {
  slug: repo,
  area: "llm",
  commit,
  hook: {
    en: "A 200-question LLM eval has only a 26.9 % chance of catching this 4-bit drop. You need 668.",
    de: "Eine 200-Fragen-Eval erkennt diesen 4-Bit-Abfall nur zu 26,9 %. Für 80 % braucht man 668 Fragen.",
    tr: "200 soruluk bir LLM eval'inin bu 4-bit düşüşü yakalama şansı yalnızca %26,9. 668 soru gerekir.",
  },
  badge: { en: "200 Q = 26.9 % chance", de: "200 Fragen = 26,9 %", tr: "200 soru = %26,9 şans" },
  summary: {
    en: "How many questions an eval needs to see a loss, by the exact sign test. A {200-question|readme} run sees the 4-bit loss of sql-under-compression with a chance of {26.9 %|readme}; {668 questions|readme} give {80 %|readme}.",
    de: "Wie viele Fragen eine Evaluation braucht, um mit dem exakten Vorzeichentest einen Verlust zu sehen. Ein Lauf mit {200 Fragen|readme} sieht den 4-Bit-Verlust aus sql-under-compression mit einer Wahrscheinlichkeit von {26,9 %|readme}, einer mit {668 Fragen|readme} mit {80 %|readme}.",
    tr: "Kesin işaret testine göre bir eval'in kaybı görebilmesi için kaç soruya ihtiyacı var. {200 soruluk|readme} bir koşu sql-under-compression'daki 4-bit kaybını {%26,9|readme} olasılıkla görür; {668 soru|readme} {%80|readme} güç verir.",
  },
  question:
    "How many questions does an eval need before it can see that a new version of a model, a 4-bit copy for example, answers worse than the old one?",
  answer:
    "The required sample size depends on two quantities: the regression you want to catch and the fraction of questions where the two model versions disagree. Using the exact paired sign test shows why a small pilot run missed the 4-bit SQL regression in sql-under-compression: it was severely underpowered, not unlucky, and normal approximations underestimate the needed question count on small evals.",
  analysis: [
    {
      label: "Statistical model",
      detail:
        "Both models answer the same questions, so only disagreements (lost vs gained) carry signal. The number of disagreements is binomial, and conditional on disagreeing a question is lost with probability (differ rate + loss) divided by twice the differ rate.",
    },
    {
      label: "Exact computation",
      detail:
        "Sums exact binomial disagreement probabilities against exact-integer two-sided sign-test thresholds (default level {0.05|readme}), dropping only tail terms summing below {1e-18|readme}.",
    },
    {
      label: "Rounding sensitivity",
      detail:
        "Provides --from to read raw integer counts (lost, gained, total) directly from a finished run so rounding rates to one decimal does not shift sample-size plans.",
    },
    {
      label: "Verification",
      detail:
        "Checked against exhaustive outcome enumeration up to {47 questions|readme} (within {1e-12|readme}), direct sign-test scans, and every published threshold in sql-under-compression.",
    },
  ],
  results: [
    "Power on sql-under-compression ({85 of 1,034|readme} differing, {59 questions lost, 26 gained|readme}, {3.2 points|readme} loss): catching the loss with {80 %|readme} power requires {668 questions|readme}; a {200 questions|readme} run has only a {26.9 %|readme} chance.",
    "Power curve across run sizes: rises from {11 %|powerTests} at {100 questions|powerTests} to {94 %|powerTests} at all {1,034|powerTests} questions.",
    "Exact vs normal approximation: the normal approximation underestimates the plan at {626 questions|decisions} instead of {668|decisions} ({7 %|decisions} too small). Rounded inputs ({8.2 %|readme}, {3.2 points|readme}) shift the plan to {663 questions|readme} and {27.1 %|readme} at {200|readme}.",
    "Minimum detectable loss (at {8.2 %|readme} differ rate, {80 %|readme} power): {5.8 points|readme} at {200 questions|readme} and {2.6 points|readme} at {1,034|readme}. {132 tests|ci} pass in CI.",
  ],
  limits: [
    "The two inputs are assumptions. Using the loss a run has just measured to explain that same run's p-value is circular. A plan should use the smallest loss that would matter, for example the largest one a release may lose.",
    "The differ rate of a pilot run is itself uncertain. A higher differ rate needs more questions for the same loss, so the safe choice is the upper end of the pilot's interval.",
    "Questions are taken as independent. Spider's questions share {20 databases|readme}, and questions on the same database tend to fail together. Then the real noise is larger than the sign test assumes, and a plan from this tool is too small.",
    "Only a loss counts. The test is two-sided, as in release-gate, but the power counts only the runs that show more lost than gained questions.",
    "From {80 %|readme} of questions differing, the power can drop a little with one more question, and a smaller run may reach the target too: with {95 %|readme} differing and a loss of {73 points|readme}, the tool reports {15 questions|readme}, while {13|readme} already reach {80 %|readme}. Below {80 %|readme} no such case was found.",
    "Runs go up to {100,000 questions|readme}, and a plan that needs more says so. The slowest plan measured took {14 s|readme}.",
  ],
  reproduce: {
    commands: [
      "python -m howmany --from 59 26 1034 --questions 200",
      "python -m howmany --differ 8.2 --loss 3.2 --questions 200",
      "python -m howmany --differ 8.2 --questions 1034",
      "pip install -r requirements-dev.txt",
      "pytest",
    ],
    note: "Run from a clone, with nothing to install: the tool uses only Python's standard library. The first command prints the plan above, the third the smallest loss a full run sees. The test tools are needed only for the checks. CI runs ruff, mypy in strict mode, vulture and the tests.",
  },
  sources: {
    readme: pinned(repo, commit, "README.md"),
    decisions: pinned(repo, commit, "DECISIONS.md"),
    powerTests: pinned(repo, commit, "tests/test_power.py"),
    cliTests: pinned(repo, commit, "tests/test_cli.py"),
    code: pinned(repo, commit, "howmany/power.py"),
    ci: ciRun(repo, "46607825704"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Power by run size, with the counts from sql-under-compression",
      de: "Teststärke nach Laufgröße, mit den Zahlen aus sql-under-compression",
      tr: "Koşu boyutuna göre istatistiksel güç, sql-under-compression sayılarıyla",
    },
    unit: {
      en: "% of runs that show the loss",
      de: "% der Läufe, die den Verlust zeigen",
      tr: "kaybı gösteren koşuların yüzdesi",
    },
    scale: "linear",
    data: [
      {
        name: { en: "100 questions", de: "100 Fragen", tr: "100 soru" },
        value: 11,
        label: "11 %",
        source: "powerTests",
      },
      {
        name: {
          en: "200 questions, my first run",
          de: "200 Fragen, mein erster Lauf",
          tr: "200 soru, ilk koşum",
        },
        value: 26.9,
        label: "26.9 %",
        source: "powerTests",
      },
      {
        name: { en: "400 questions", de: "400 Fragen", tr: "400 soru" },
        value: 54,
        label: "54 %",
        source: "powerTests",
      },
      {
        name: { en: "600 questions", de: "600 Fragen", tr: "600 soru" },
        value: 75,
        label: "75 %",
        source: "powerTests",
      },
      {
        name: { en: "800 questions", de: "800 Fragen", tr: "800 soru" },
        value: 87,
        label: "87 %",
        source: "powerTests",
      },
      {
        name: {
          en: "1,034 questions, the full run",
          de: "1.034 Fragen, der volle Lauf",
          tr: "1.034 soru, tam koşu",
        },
        value: 94,
        label: "94 %",
        source: "powerTests",
      },
    ],
  },
  stack: ["Python", "exact sign test", "power analysis", "pytest", "mypy", "GitHub Actions"],
  doi: "10.5281/zenodo.24711636",
};
