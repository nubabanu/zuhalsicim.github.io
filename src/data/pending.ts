import type { Localized, ProjectSlug } from "./types.ts";

/**
 * Content that is prepared but not public yet. Nothing here is rendered until `live` is true, so the
 * site never links to a Space or an article that does not exist. Turn an entry on after its upload;
 * the weekly CI run then checks that its link answers.
 */
export interface Demo {
  readonly space: string;
  readonly project: ProjectSlug;
  readonly live: boolean;
  readonly what: Localized<string>;
}

export const DEMOS: readonly Demo[] = [
  {
    space: "ZuhalSicim/sql-under-compression-explorer",
    project: "sql-under-compression",
    live: false,
    what: {
      en: "Every answer of the four precisions, question by question, with the paired comparison.",
      de: "Jede Antwort der vier Präzisionen, Frage für Frage, mit dem gepaarten Vergleich.",
    },
  },
  {
    space: "ZuhalSicim/cooling-surrogate",
    project: "cooling-surrogate",
    live: false,
    what: {
      en: "Ask the surrogate and the solver the same question and see where the gate sends it.",
      de: "Surrogat und Solver dieselbe Frage stellen und sehen, wohin das Gate sie schickt.",
    },
  },
  {
    space: "ZuhalSicim/gpu-fleet-scheduling",
    project: "gpu-fleet-scheduling",
    live: false,
    what: {
      en: "Replay two days of the trace under two schedulers side by side.",
      de: "Zwei Tage des Traces unter zwei Schedulern nebeneinander abspielen.",
    },
  },
  {
    space: "ZuhalSicim/release-gate",
    project: "release-gate",
    live: false,
    what: {
      en: "The release gate on the real benchmark files: change the policy and watch the decision.",
      de: "Das Release-Gate auf den echten Benchmark-Dateien: die Policy ändern und die Entscheidung beobachten.",
    },
  },
];

export interface Article {
  readonly url: string;
  readonly title: Localized<string>;
  readonly published: string;
}

/** Set once the article is online. */
export const ARTICLE: Article | null = null;
