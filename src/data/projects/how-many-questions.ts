// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "how-many-questions";
const commit = "bed5017c929189a2264a329f20e1d7f5d530ce98";

export const howManyQuestions: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "How many questions an eval needs to see a loss, by the exact sign test. A {200-question|readme} run sees the 4-bit loss of sql-under-compression with a chance of {26.9 %|readme}; {668 questions|readme} give {80 %|readme}.",
    de: "Wie viele Fragen eine Evaluation braucht, um mit dem exakten Vorzeichentest einen Verlust zu sehen. Ein Lauf mit {200 Fragen|readme} sieht den 4-Bit-Verlust aus sql-under-compression mit einer Wahrscheinlichkeit von {26,9 %|readme}, einer mit {668 Fragen|readme} mit {80 %|readme}.",
  },
  question:
    "How many questions does an eval need before it can see that a new version of a model, a 4-bit copy for example, answers worse than the old one?",
  answer:
    "It depends on two numbers: the loss to be found and the share of questions the two versions answer differently. In sql-under-compression, q4_k_m answered {85 of 1,034|readme} Spider questions differently from f16 and lost {3.2 points|readme}: {59 questions lost, 26 gained|readme}. Taking those counts as the truth, a run needs {668 questions|readme} to see the loss with a chance of {80 %|readme}. My first run there had {200 questions|readme} and could not see it. Its chance was {26.9 %|readme}, so that was the likely outcome, not bad luck.",
  measured: [
    "Both versions answer the same questions, so only the questions they answer differently tell them apart. Lost went from right to wrong, gained from wrong to right. The exact two-sided sign test asks how likely a split at least this uneven would be if each differing question were a fair coin toss. It is the test release-gate and sql-under-compression use.",
    "For a plan, the number of differing questions in a run is binomial, and each differing question is lost with chance (differ rate + loss) divided by twice the differ rate. The power is the chance that the test lands below the level, {0.05|readme} by default, with more lost than gained questions. The code sums it over every number of differing questions and leaves out only terms that add up to less than {1e-18|readme}. The fewest lost questions that reach the level are counted with exact integers.",
    "The normal approximation gives {626 questions|decisions} for the same plan, the exact sum {668|decisions}, {7 %|decisions} more. With few differing questions, as in a plan for a small eval, the approximation is too hopeful.",
    "With the counts from sql-under-compression, the power goes from {11 %|powerTests} at {100 questions|powerTests} to {94 %|powerTests} at all {1,034|powerTests}. It is the same table as in my article on that run, and a test pins every row.",
    "Typed with one decimal, as {8.2 %|readme} and {3.2 points|readme}, the same run gives {663 questions|readme}, and {27.1 %|readme} at {200|readme}. That is why --from takes the counts of a finished run, questions lost, gained and asked, so nothing is rounded.",
    "At {8.2 %|readme} of questions differing, the smallest loss seen with a chance of {80 %|readme} is {5.8 points|readme} at {200 questions|readme} and {2.6 points|readme} at {1,034|readme}.",
    "The tests check the power against a sum over every possible outcome for runs of up to {47 questions|readme}, within {1e-12|readme}, the counts against a direct scan with the sign test, and the thresholds and p-values against the ones sql-under-compression publishes. Every example in the README is a test. {132 tests|ci} pass in CI.",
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
    },
    unit: { en: "% of runs that show the loss", de: "% der Läufe, die den Verlust zeigen" },
    scale: "linear",
    data: [
      {
        name: { en: "100 questions", de: "100 Fragen" },
        value: 11,
        label: "11 %",
        source: "powerTests",
      },
      {
        name: { en: "200 questions, my first run", de: "200 Fragen, mein erster Lauf" },
        value: 27,
        label: "27 %",
        source: "powerTests",
      },
      {
        name: { en: "400 questions", de: "400 Fragen" },
        value: 54,
        label: "54 %",
        source: "powerTests",
      },
      {
        name: { en: "600 questions", de: "600 Fragen" },
        value: 75,
        label: "75 %",
        source: "powerTests",
      },
      {
        name: { en: "800 questions", de: "800 Fragen" },
        value: 87,
        label: "87 %",
        source: "powerTests",
      },
      {
        name: { en: "1,034 questions, the full run", de: "1.034 Fragen, der volle Lauf" },
        value: 94,
        label: "94 %",
        source: "powerTests",
      },
    ],
  },
  stack: ["Python", "exact sign test", "power analysis", "pytest", "mypy", "GitHub Actions"],
  doi: "10.5281/zenodo.24711636",
};
