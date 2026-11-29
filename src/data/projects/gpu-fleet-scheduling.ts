import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "gpu-fleet-scheduling";
const commit = "2eff3b53a9257c662e34c92d4859536ba6da6e1e";

export const gpuFleetScheduling: Project = {
  slug: repo,
  area: "science",
  commit,
  summary: {
    en: "Replaying Alibaba's GPU cluster trace: a scheduler that knows the GPU type cuts mean job completion time by {53 %|main} at benchmark GPU speeds, in a simulator first checked against queueing theory.",
    de: "Replay des GPU-Cluster-Traces von Alibaba: Ein Scheduler, der den GPU-Typ kennt, senkt die mittlere Job-Durchlaufzeit bei Benchmark-Geschwindigkeiten um {53 %|main}, in einem Simulator, den ich zuerst gegen die Warteschlangentheorie geprüft habe.",
  },
  question:
    "On a fleet that mixes old and new GPUs, how much sooner do jobs finish when the scheduler knows which job runs best on which GPU type?",
  answer:
    "A lot. Replaying the Alibaba PAI trace ({6,742 GPUs|fleet} of five types), sending each job to its fastest free GPU type cuts the mean job completion time by {53 %|main} ({95 % CI 52 to 54 %|main}) against a type-blind scheduler, from {83.3 to 39.3 minutes|main}, lower in {10 of 10|main} paired seeds. The per-type speeds are assumed from published benchmarks; with every speed gap halved the gain is still {30.5 %|sensitivity}.",
  measured: [
    "A discrete-event simulator: an event queue, GPUs shared in percent as in the trace, best-fit packing, and the policies. Each job has a fixed amount of work; on a GPU type it runs at that type's speed for its job type.",
    "Before any policy comparison, the simulator runs as a plain queue against exact results: M/M/1, M/M/c (Erlang C) and M/D/1 (Pollaczek-Khinchine). All {5 cases|validation} land within one standard error, and Little's law holds.",
    "Ten seeds replay ten separate two-day windows of the trace, with every job and the whole fleet. Changes are paired per seed with a bootstrap interval.",
    "Almost none of the gain comes from shorter queues: at the trace's own load the mean wait is under a second either way. The gain is placement on faster GPUs.",
  ],
  limits: [
    "The trace does not say how fast a job would have run elsewhere, so the speed table is an assumption. The sensitivity table shows how far the answer moves with it.",
    "No network topology and no interference between jobs that share a GPU.",
  ],
  reproduce: {
    commands: [
      "pip install -r requirements-dev.txt",
      "python scripts/download_trace.py",
      "python -m fleetsim.trace",
      "python -m fleetsim.validate",
      "python -m fleetsim.experiments",
      "python scripts/make_tables.py",
    ],
    note: "The trace download is checked against the published checksums. CI runs the tests, checks that the README tables match the result files, and runs every experiment on a committed six-hour sample of the trace.",
  },
  sources: {
    main: pinned(repo, commit, "results/main.json"),
    sensitivity: pinned(repo, commit, "results/sensitivity.json"),
    validation: pinned(repo, commit, "results/validation.json"),
    fleet: pinned(repo, commit, "data/trace/fleet.csv"),
    ci: ciRun(repo, "46297925670"),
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
