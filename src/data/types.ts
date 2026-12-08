// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

export type Lang = "en" | "de" | "tr";

export type Localized<T> = Readonly<Record<Lang, T>>;

/**
 * A sentence whose figures carry their proof. `{3.2 points|accuracy}` is the figure "3.2 points",
 * proven by the source with the id "accuracy". Digits outside braces are only allowed in names
 * such as q4_k_m (see IDENTIFIERS_WITH_DIGITS in claims.test.ts); a test enforces this.
 */
export type Claim = string;

export interface Source {
  /** Short and language-neutral: a run id, a file name, a pull request number. */
  readonly label: string;
  /** A permalink: a commit-pinned file, a CI run or a pull request, never a moving branch. */
  readonly url: string;
}

export type Sources = Readonly<Record<string, Source>>;

/** One bar or dot of a chart. `value` is drawn, `label` is shown, `source` proves it. */
interface Datum {
  /** A plain string where the name reads the same in both languages, such as q4_k_m. */
  readonly name: string | Localized<string>;
  readonly value: number;
  readonly label: string;
  readonly source: string;
  readonly low?: number;
  readonly high?: number;
}

/** Two counts of one row drawn from a shared axis, such as questions lost and gained. */
interface Pair {
  readonly name: string;
  readonly left: number;
  readonly right: number;
  readonly source: string;
}

interface ChartText {
  readonly title: Localized<string>;
  readonly unit: Localized<string>;
}

export interface ValueChart extends ChartText {
  readonly kind: "bars" | "dots";
  readonly scale: "linear" | "log";
  readonly data: readonly Datum[];
  /** A vertical reference line, for example zero difference or "as large as the scheme's error". */
  readonly reference?: { readonly value: number; readonly label: Localized<string> };
}

export interface DivergingChart extends ChartText {
  readonly kind: "diverging";
  readonly legend: Localized<readonly [string, string]>;
  readonly data: readonly Pair[];
}

export type ChartSpec = ValueChart | DivergingChart;

export const PROJECT_SLUGS = [
  "tunnel-taught",
  "mixed-precision-stencils",
  "cooling-surrogate",
  "differentiable-optics",
  "cancel-before-synthesis",
  "tenant-guard",
  "sql-under-compression",
  "release-gate",
  "how-many-questions",
  "table-aware-chunking",
  "gpu-fleet-scheduling",
  "spec-decode-under-load",
  "int4-gemv-cuda",
] as const;

export type ProjectSlug = (typeof PROJECT_SLUGS)[number];

interface AnalysisPoint {
  readonly label: string;
  readonly detail: Claim;
}

export interface Project {
  readonly slug: ProjectSlug;
  readonly area: "llm" | "science";
  /** The commit every results link on the page points at. */
  readonly commit: string;
  /** Short, concrete headline highlighting why the experiment matters and its surprising outcome. */
  readonly hook: Localized<string>;
  /** Crisp 2-second punchline badge shown on the thumbnail corner. */
  readonly badge: Localized<string>;
  readonly summary: Localized<Claim>;
  readonly question: Claim;
  readonly answer: Claim;
  readonly analysis: readonly AnalysisPoint[];
  readonly results: readonly Claim[];
  readonly limits: readonly Claim[];
  readonly reproduce: { readonly commands: readonly string[]; readonly note: Claim };
  readonly sources: Sources;
  readonly chart: ChartSpec;
  readonly stack: readonly string[];
  readonly liveUrl?: string;
  readonly liveLabel?: Localized<string>;
  /**
   * The bare all-versions DOI of the repository's archive, such as "10.5281/zenodo.24711638".
   * It is listed with the proof, but no figure may cite it: it resolves to the newest release, not
   * to the pinned commit.
   */
  readonly doi?: string;
}
