// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "gpu-fleet-scheduling";
const commit = "e49d9c622c6cc2b43bb96695fa5ef24247e1e6ff";

export const gpuFleetScheduling: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "Replaying Alibaba's GPU cluster trace in a simulator first checked against queueing theory: a scheduler that knows the GPU type cuts mean job completion time by {53 %|main} at benchmark GPU speeds, a few percent at the speeds the trace's own repeated jobs show.",
    de: "Replay des GPU-Cluster-Traces von Alibaba in einem Simulator, den ich zuerst gegen die Warteschlangentheorie geprüft habe: Ein Scheduler, der den GPU-Typ kennt, senkt die mittlere Job-Durchlaufzeit bei Benchmark-Geschwindigkeiten um {53 %|main}, bei den Geschwindigkeiten, die wiederholte Jobs im Trace selbst zeigen, um wenige Prozent.",
  },
  question:
    "On a fleet that mixes old and new GPUs, how much sooner do jobs finish when the scheduler knows which job runs best on which GPU type?",
  answer:
    "At benchmark GPU speeds, a lot; by the trace's own run times, little. Replaying the Alibaba PAI trace ({6,742 GPUs|fleet} of five types) with per-type speeds from published benchmarks, sending each job to its fastest free GPU type cuts the mean job completion time by {53 %|main} ({95 % CI 52 to 54 %|main}) against a type-blind scheduler, from {83.3 to 39.3 minutes|main}, lower in {10 of 10|main} paired seeds. With every speed gap halved the gain is still {30.5 %|sensitivity}. But the trace's repeated jobs barely show those gaps: where one ran on both an old K80-class GPU and a P100 ({9,241 jobs|calibration}), its median run took {1.01 times|calibration} as long on the old one, while the benchmarks predict {3.10|calibration}. Replayed with the gaps shrunk to the power {0.1|sensitivity} (one is the full benchmark gap, zero none), still a little more than such jobs show, the gain is {6.7 %|sensitivity}.",
  measured: [
    "A discrete-event simulator: an event queue, GPUs shared in percent as in the trace, best-fit packing, and the policies. Each job has a fixed amount of work; on a GPU type it runs at that type's speed for its job type.",
    "Before any policy comparison, the simulator runs as a plain queue against exact results: M/M/1, M/M/c (Erlang C) and M/D/1 (Pollaczek-Khinchine). All {5 cases|validation} land within one standard error, and Little's law holds.",
    "Ten seeds replay ten separate two-day windows of the trace, with every job and the whole fleet. Changes are paired per seed with a bootstrap interval.",
    "Almost none of the gain comes from shorter queues: at the trace's own load the mean wait is under a second either way. The gain is placement on faster GPUs.",
    "To test the speed table, every successful run whose GPU tasks all ran on one type is keyed by its PAI group tag (same entry script, parameters and data) and its GPU request. For each key and each pair of types it ran on, the ratio of its median run times is set against the ratio the table predicts, and one exponent sums up how much of the predicted gap shows.",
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
    },
    unit: { en: "% shorter mean completion time", de: "% kürzere mittlere Durchlaufzeit" },
    scale: "linear",
    data: [
      {
        name: { en: "no speed gaps", de: "keine Unterschiede" },
        value: 0,
        label: "0 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps halved", de: "Unterschiede halbiert" },
        value: 30.5,
        label: "30.5 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps as assumed", de: "wie angenommen" },
        value: 52.9,
        label: "52.9 %",
        source: "sensitivity",
      },
      {
        name: { en: "gaps squared", de: "Unterschiede quadriert" },
        value: 80.9,
        label: "80.9 %",
        source: "sensitivity",
      },
    ],
  },
  stack: ["Python", "NumPy", "SciPy (HiGHS)", "pandas", "discrete-event simulation"],
};
