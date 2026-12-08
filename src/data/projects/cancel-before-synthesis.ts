// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "cancel-before-synthesis";
const commit = "0cfb76b80abd3c278c743be22d67c4e3004c036e";

export const cancelBeforeSynthesis: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "Qiskit shatters cancelling quantum gates before noticing they undo each other.",
    de: "Qiskit zerlegt sich aufhebende Quantengatter, bevor es merkt, dass sie sich auslöschen.",
    tr: "Qiskit birbirini götüren kuantum kapılarını, birbirini sildiğini fark etmeden parçalıyor.",
  },
  badge: { en: "0.07 % on MQT Bench", de: "0,07 % auf MQT Bench", tr: "MQT Bench'te %0,07" },
  summary: {
    en: "An exact Qiskit cancellation pass before multi-controlled gates are split: on {209|mqt} MQT Bench circuits it changes almost nothing ({0.07 %|mqt}), while on lowered compute-use-uncompute conditionals it cuts two-qubit gates by up to {62.7 %|lowered}.",
    de: "Ein exakter Qiskit-Pass vor dem Zerlegen mehrfach gesteuerter Gatter: Auf {209|mqt} MQT-Bench-Schaltungen ändert er fast nichts ({0,07 %|mqt}), bei einzeln gelowerten Compute-Use-Uncompute-Bedingungen spart er bis zu {62,7 %|lowered} Zwei-Qubit-Gatter.",
    tr: "Çok kontrollü kapılar bölünmeden önce çalışan kesin bir Qiskit sadeleştirme geçişi: {209|mqt} MQT Bench devresinde neredeyse hiçbir şeyi değiştirmiyor ({%0,07|mqt}), ama indirgenmiş compute-use-uncompute koşullularında iki kübitlik kapıları {%62,7|lowered} oranına kadar azaltıyor.",
  },
  question:
    "Does an exact cancellation pass save two-qubit gates when it runs before Qiskit splits multi-controlled gates?",
  answer:
    "On standard benchmark circuits, almost never, because they rarely contain back-to-back multi-controlled inverses. On lowered conditional programs that compute, use, and uncompute the same predicate across repeated statements, the pass removes large redundant oracle pairs before synthesis breaks them into dozens of two-qubit gates. Because those programs are redundant by construction, the result measures what stock Qiskit pipelines leave behind rather than a universal compiler gain.",
  analysis: [
    {
      label: "Why stock Qiskit misses it",
      detail:
        "Qiskit's level 2 and level 3 split every gate on three or more qubits before cancelling inverses. Level 1 cancels earlier only for adjacent gates up to three controls. Automated tests pin each stock behaviour in CI.",
    },
    {
      label: "Pass rules",
      detail:
        "Runs at the end of Qiskit's pre_init stage using exact bit-level commutation rules for multi-controlled X and phase gates, scaling with control count rather than exponential matrix size. Unknown gates stop traversal safely without moving.",
    },
    {
      label: "Benchmark breakdown",
      detail:
        "Two contrasting suites compiled to IBM Heron's basis (cz, rz, sx, x) across five pipelines: {209|mqt} standard MQT Bench circuits ({3 to 10 qubits|mqt}), plus {12|lowered} repeated-condition compute-use-uncompute programs modelled on Rhyme (arXiv:2401.15073) and {3|lowered} alternating-condition controls.",
    },
    {
      label: "Equivalence verification",
      detail:
        "Checks state-vector equality (including global phase) before synthesis on random inputs, post-compilation equivalence from the all-zero state, and full operator equality on random small circuits.",
    },
  ],
  results: [
    "Standard MQT Bench ({209|mqt} circuits): the pass removed pre-synthesis gates in {28|mqt} circuits, but only {3|mqt} exited level 3 with fewer two-qubit gates ({20 fewer of 29,523, or 0.07 %|mqt}), with zero regressions.",
    "Lowered repeated conditionals: saved {59.8 to 62.7 %|lowered} two-qubit gates over the best of four stock Qiskit pipelines in {10 of 12|lowered} programs (the remaining {2|lowered} used gates on at most {4 qubits|lowered}, which CommutativeInverseCancellation already catches).",
    "Alternating-condition control ({3|lowered} programs): removed nothing, confirming no false cancellations.",
    "Exactness checks: {224 of 224|results} circuits preserved exact state and global phase through the pass, and {1,120 of 1,120|results} compiled circuits matched their input from the all-zero state.",
  ],
  limits: [
    "The programs are a model of the paper's description, not output of Rhyme's compiler, which is not public. A compiler that joins statements on the same condition before lowering them would not need this pass for it.",
    "All-to-all connectivity, one basis, one seed and one Qiskit version. Routed counts on a real coupling map, where SWAP gates come on top, are not measured.",
    "Gate counts and depth only: no noise model, no hardware run.",
    "The pass only cancels and merges; it does not resynthesise. A gate it cannot move past, such as an h on the target, ends the search.",
  ],
  reproduce: {
    commands: [
      "pip install --require-hashes -r requirements.lock",
      "pytest -q",
      "python -m presynth.run --config configs/full.json --results results",
      "python scripts/make_tables.py",
    ],
    note: "CPU only, a few minutes on a laptop. The last command writes the README's answer and tables from the result files. CI runs the tests, mypy and vulture, checks that the README matches the result files, and runs every pipeline on small circuits.",
  },
  sources: {
    mqt: pinned(repo, commit, "results/mqt_bench.json"),
    lowered: pinned(repo, commit, "results/lowered.json"),
    results: pinned(repo, commit, "results/"),
    stock: pinned(repo, commit, "tests/test_stock_qiskit.py"),
    ci: ciRun(repo, "46354164495"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Two-qubit gates saved against the best of four stock Qiskit pipelines",
      de: "Eingesparte Zwei-Qubit-Gatter gegenüber der besten von vier unveränderten Qiskit-Pipelines",
      tr: "Dört standart Qiskit pipeline'ının en iyisine göre tasarruf edilen iki kübitlik kapılar",
    },
    unit: {
      en: "% fewer two-qubit gates",
      de: "% weniger Zwei-Qubit-Gatter",
      tr: "% daha az iki kübitlik kapı",
    },
    scale: "linear",
    data: [
      {
        name: {
          en: "fibonacci-repeated, 10 qubits",
          de: "fibonacci-repeated, 10 Qubits",
          tr: "fibonacci-repeated, 10 kübit",
        },
        value: 61.7,
        label: "61.7 %",
        source: "lowered",
      },
      {
        name: {
          en: "cantor-repeated, 10 qubits",
          de: "cantor-repeated, 10 Qubits",
          tr: "cantor-repeated, 10 kübit",
        },
        value: 60.6,
        label: "60.6 %",
        source: "lowered",
      },
      {
        name: {
          en: "cantor-repeated, 8 qubits",
          de: "cantor-repeated, 8 Qubits",
          tr: "cantor-repeated, 8 kübit",
        },
        value: 0,
        label: "0 %",
        source: "lowered",
      },
      {
        name: {
          en: "alternating, 10 qubits",
          de: "alternating, 10 Qubits",
          tr: "alternating, 10 kübit",
        },
        value: 0,
        label: "0 %",
        source: "lowered",
      },
      {
        name: {
          en: "MQT Bench, all 209 circuits",
          de: "MQT Bench, alle 209 Schaltungen",
          tr: "MQT Bench, tüm 209 devre",
        },
        value: 0.07,
        label: "0.07 %",
        source: "mqt",
      },
    ],
  },
  stack: ["Python", "Qiskit", "MQT Bench", "Hypothesis", "quantum compilation"],
};
