// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "gpu-fleet-scheduling";
const commit = "e49d9c622c6cc2b43bb96695fa5ef24247e1e6ff";

export const gpuFleetScheduling: Project = {
  slug: repo,
  area: "science",
  commit,
  hook: {
    en: "Benchmark speeds show a 53 % scheduling gain. The 6.7 % figure is a sensitivity case, not the Alibaba trace.",
    de: "Benchmark-Geschwindigkeiten zeigen 53 % Scheduling-Gewinn. Die 6,7 % sind ein Sensitivitätsfall, nicht der Alibaba-Trace.",
    tr: "Benchmark hızları %53 scheduling kazancı gösteriyor. %6,7 değeri Alibaba trace'i değil, bir duyarlılık senaryosu.",
  },
  badge: {
    en: "53 % benchmark, 6.7 % scaled",
    de: "53 % Benchmark, 6,7 % skaliert",
    tr: "%53 benchmark, %6,7 ölçekli",
  },
  summary: {
    en: "Replaying Alibaba's GPU cluster trace in a simulator first checked against queueing theory: a scheduler that knows the GPU type cuts mean job completion time by {53 %|main} at benchmark GPU speeds, and by {6.7 %|sensitivity} when every benchmark speed gap is raised to the power {0.1|sensitivity}. That power is still slightly above the fit to the trace's own repeated jobs ({-0.12|calibration}).",
    de: "Replay des GPU-Cluster-Traces von Alibaba in einem Simulator, den ich zuerst gegen die Warteschlangentheorie geprüft habe: Ein Scheduler, der den GPU-Typ kennt, senkt die mittlere Job-Durchlaufzeit bei Benchmark-Geschwindigkeiten um {53 %|main} und um {6,7 %|sensitivity}, wenn jeder Benchmark-Abstand in die Potenz {0,1|sensitivity} gehoben wird. Diese Potenz liegt noch leicht über dem Fit an die wiederholten Jobs des Traces ({-0,12|calibration}).",
    tr: "Alibaba'nın GPU cluster trace'ini önce kuyruk teorisine karşı doğrulanan bir simülatörde tekrar oynatma: GPU tipini bilen scheduler, benchmark hızlarında ortalama bitiş süresini {%53|main}, her benchmark hız farkı {0,1|sensitivity} üssüne yükseltildiğinde ise {%6,7|sensitivity} kısaltıyor. Bu üs, trace'in kendi tekrarlanan işlerine uydurulan değerin ({-0,12|calibration}) hâlâ biraz üzerinde.",
  },
  question:
    "On a fleet that mixes old and new GPUs, how much sooner do jobs finish when the scheduler knows which job runs best on which GPU type?",
  answer:
    "Under benchmark GPU speedups, type-aware placement cuts mean job completion time roughly in half, driven by placing jobs on faster free GPUs rather than shorter queues. The trace's own repeated jobs barely sped up on a newer GPU. The {6.7 %|sensitivity} figure is that comparison with every benchmark gap raised to the power {0.1|sensitivity}, still slightly above the fitted power, not a gain the trace itself measured.",
  analysis: [
    {
      label: "Cluster trace & fleet",
      detail:
        "Alibaba PAI production trace spanning {6,742 GPUs|fleet} across five GPU types, replayed across ten separate two-day windows using paired seeds and bootstrap intervals.",
    },
    {
      label: "Simulator & queue checks",
      detail:
        "Discrete-event simulator modelling fractional GPU sharing and best-fit packing. Validated before policy runs against exact queueing theory: M/M/1, M/M/c (Erlang C), M/D/1 (Pollaczek-Khinchine), and Little's law.",
    },
    {
      label: "Mechanism check",
      detail:
        "At the trace's own load, mean queue wait stays under a second for both schedulers, confirming that any completion-time saving comes from GPU speed differences rather than queueing.",
    },
    {
      label: "Empirical calibration",
      detail:
        "Cross-checked the benchmark speed table against repeated jobs in the trace (matched by identical PAI group tag and GPU request) that ran across multiple GPU types, then swept a gap-scaling exponent from zero to squared benchmark gaps.",
    },
  ],
  results: [
    "Benchmark speed assumptions: mean job completion time drops by {53 %|main} ({95 % CI 52 to 54 %|main}), from {83.3 to 39.3 minutes|main}, winning in {10 of 10|main} paired seeds; halving every speed gap still yields {30.5 %|sensitivity}.",
    "Empirical trace calibration: across {9,241 jobs|calibration} run on both K80-class and P100 GPUs, the median run took {1.01 times|calibration} as long on the older GPU versus {3.10|calibration} predicted by benchmarks.",
    "Realistic scaled gain: shrinking speed gaps to exponent {0.1|sensitivity} (still slightly above what repeated jobs show) cuts the scheduling gain to {6.7 %|sensitivity}.",
    "Queueing validation: all {5 cases|validation} against exact M/M/1, M/M/c and M/D/1 theory landed within one standard error.",
  ],
  limits: [
    "The trace does not say how fast a job would have run elsewhere, so the speed table comes from benchmarks. I checked it against the trace: fitted to the run times of {11,519 repeated jobs|calibration} that ran on two or more GPU types, the gaps come out at the power {-0.12|calibration}, and for long runs of one task and one instance at {+0.05|calibration} ({95 % CI +0.02 to +0.09|calibration}). Why these jobs barely sped up on faster GPUs is open, and the runs of one job on different types need not have had the same inputs.",
    "No network topology and no interference between jobs that share a GPU.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "python scripts/download_trace.py",
      "python -m fleetsim.trace",
      "python -m fleetsim.validate",
      "python -m fleetsim.experiments",
      "python -m fleetsim.calibrate",
      "python scripts/make_tables.py",
    ],
    note: "The trace download is checked against the published checksums. CI runs the tests, checks that the README tables match the result files, runs every experiment on a committed six-hour sample of the trace, and runs the calibration on a committed sample of repeated jobs.",
  },
  sources: {
    main: pinned(repo, commit, "results/main.json"),
    sensitivity: pinned(repo, commit, "results/sensitivity.json"),
    calibration: pinned(repo, commit, "results/calibration.json"),
    validation: pinned(repo, commit, "results/validation.json"),
    fleet: pinned(repo, commit, "data/trace/fleet.csv"),
    ci: ciRun(repo, "46327074642"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Gain of the type-aware scheduler as the speed gaps are scaled",
      de: "Gewinn des typbewussten Schedulers, wenn die Geschwindigkeitsunterschiede skaliert werden",
      tr: "Hız farkları ölçeklendikçe tip duyarlı scheduler kazancı",
    },
    unit: {
      en: "% shorter mean completion time",
      de: "% kürzere mittlere Durchlaufzeit",
      tr: "% daha kısa ortalama bitiş süresi",
    },
    scale: "linear",
    data: [
      {
        name: { en: "no speed gaps", de: "keine Unterschiede", tr: "hız farkı yok" },
        value: 0,
        label: "0 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps halved", de: "Unterschiede halbiert", tr: "farklar yarıya inince" },
        value: 30.5,
        label: "30.5 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps as assumed", de: "wie angenommen", tr: "varsayıldığı gibi" },
        value: 52.9,
        label: "52.9 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps squared", de: "Unterschiede quadriert", tr: "farkların karesi" },
        value: 80.9,
        label: "80.9 %",
        source: "sensitivity",
      },
    ],
  },
  stack: ["Python", "NumPy", "SciPy (HiGHS)", "pandas", "discrete-event simulation"],
};
