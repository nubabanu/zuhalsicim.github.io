// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { parseClaim } from "../lib/claim.ts";
import { numbersIn } from "../lib/numbers.ts";
import { SQL_PRINTED } from "./live.ts";
import { PROJECT_BODY_DE } from "./projects-de.ts";
import { PROJECT_BODY_TR } from "./projects-tr.ts";
import { PROJECTS, projectList } from "./projects.ts";
import { RESULTS } from "./results.ts";
import type { Claim, Lang, Localized, Sources } from "./types.ts";

/** Names that contain digits without being measured values. Every other digit must sit in a figure. */
const IDENTIFIERS_WITH_DIGITS = [
  /\bq[458]_(?:k_m|0)\b/g,
  /\bfp16\b/g,
  /\bf16\b/g,
  /\bbfloat16\b/g,
  /\bfloat(?:16|32|64)\b/g,
  /\bBF16\b/g,
  /\bFP(?:8|32)\b/g,
  /\bW[48]A16\b/g,
  /\bint(?:4|8)\b/g,
  /\b128-bit\b/g,
  /\bLean[- ]4\b/g,
  /\b1D\b/g,
  /\b2D\b/g,
  /\b1 Hz\b/g,
  /\bA100-SXM4-40GB\b/g,
  /\b(?:A100|L4|T4|K80|P100)\b/g,
  /\bRTX (?:PRO 6000|3050)\b/g,
  /\b(?:GDDR[67]|HBM2e)\b/g,
  /\bsm_(?:75|80|86|90|120)\b/g,
  /\bnvcc (?:12\.8|13\.5)\b/g,
  /\bvLLM 0\.33\.0\b/g,
  /\bVLLM_BATCH_INVARIANT=1\b/g,
  /\bEAGLE-3\b/g,
  /\bQwen3-(?:8|0\.6)B\b/g,
  /\b(?:7|70)B\b/g,
  /\be5-(?:small|base)\b/g,
  /Qwen2\.5-Coder-1\.5B-Instruct/g,
  /\bM\/[MD]\/(?:1|c)\b/g,
  /\brecall@5\b/g,
  /\bnDCG@10\b/g,
  /\bp(?:10|50|90|95)\b/g,
  /\bgt4py\b/g,
  /\b[458]-[Bb]it\b/g,
  /\bL[12]\b/g,
  /\bSHA-256\b/g,
  /\b[Ll]evel [123]\b/g,
  /\barXiv:\d{4}\.\d{5}\b/g,
  /\bGrok 4\.7\b/g,
];

const PERMALINK = [
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:blob|tree)\/[0-9a-f]{40}\/\S+$/,
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/[0-9a-f]{40}$/,
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/actions\/runs\/\d+$/,
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/,
  /^https:\/\/huggingface\.co\/datasets\/[\w.-]+\/[\w.-]+$/,
  /^https:\/\/doi\.org\/10\.5281\/zenodo\.\d+$/,
];

interface Checked {
  readonly where: string;
  readonly claim: Claim;
  readonly sources: Sources;
}

const claims: Checked[] = [
  ...projectList.flatMap((project) => {
    const de = PROJECT_BODY_DE[project.slug];
    const tr = PROJECT_BODY_TR[project.slug];
    return [
      project.summary.en,
      project.summary.de,
      project.summary.tr,
      project.question,
      project.answer,
      ...project.analysis.map((item) => item.detail),
      ...project.results,
      ...project.limits,
      project.reproduce.note,
      de.question,
      de.answer,
      ...de.analysis.map((item) => item.detail),
      ...de.results,
      ...de.limits,
      de.reproduceNote,
      tr.question,
      tr.answer,
      ...tr.analysis.map((item) => item.detail),
      ...tr.results,
      ...tr.limits,
      tr.reproduceNote,
    ].map((claim) => ({ where: project.slug, claim, sources: project.sources }));
  }),
  ...RESULTS.flatMap((result) =>
    [result.claim.en, result.claim.de, result.claim.tr].map((claim) => ({
      where: result.id,
      claim,
      sources: result.sources,
    })),
  ),
];

function stripIdentifiers(text: string): string {
  return IDENTIFIERS_WITH_DIGITS.reduce((rest, name) => rest.replace(name, ""), text);
}

function figureValues(claim: Claim, lang: Lang): string[] {
  return parseClaim(claim)
    .flatMap((segment) =>
      segment.kind === "figure"
        ? numbersIn(segment.text, lang).map((value) => `${segment.source}:${String(value)}`)
        : [],
    )
    .sort();
}

describe("every number carries its proof", () => {
  it.each(claims)("$where: digits appear only inside figures", ({ claim }) => {
    for (const segment of parseClaim(claim)) {
      if (segment.kind === "text") {
        expect(segment.text, "a figure marker is malformed").not.toMatch(/[{}]/);
        expect(stripIdentifiers(segment.text), `unproven number in: ${claim}`).not.toMatch(/\d/);
      }
    }
  });

  it.each(claims)("$where: every figure names a source that exists", ({ claim, sources }) => {
    for (const segment of parseClaim(claim)) {
      if (segment.kind === "figure") expect(sources).toHaveProperty(segment.source);
    }
  });

  it("every source is a permalink", () => {
    const all = [
      ...projectList.flatMap((project) => Object.values(project.sources)),
      ...RESULTS.flatMap((result) => Object.values(result.sources)),
    ];
    for (const { url } of all) {
      expect(
        PERMALINK.some((pattern) => pattern.test(url)),
        url,
      ).toBe(true);
    }
  });

  it("project files are pinned to the project's own commit", () => {
    for (const project of projectList) {
      for (const { url } of Object.values(project.sources)) {
        const pinned = /\/(?:blob|tree|commit)\/([0-9a-f]{40})/.exec(url)?.[1];
        if (pinned !== undefined) expect(pinned, url).toBe(project.commit);
      }
    }
  });
});

describe("the German and Turkish pages state the same numbers as the English page", () => {
  const pairs: { where: string; text: Localized<Claim> }[] = [
    ...projectList.map((project) => ({ where: project.slug, text: project.summary })),
    ...RESULTS.map((result) => ({ where: result.id, text: result.claim })),
  ];

  it.each(pairs)("$where (de)", ({ text }) => {
    expect(figureValues(text.de, "de")).toEqual(figureValues(text.en, "en"));
  });

  it.each(pairs)("$where (tr)", ({ text }) => {
    expect(figureValues(text.tr, "tr")).toEqual(figureValues(text.en, "en"));
  });
});

describe("charts", () => {
  it.each(projectList)(
    "$slug: every point is proven and drawn at its label",
    ({ chart, sources }) => {
      if (chart.kind === "diverging") {
        for (const pair of chart.data) expect(sources).toHaveProperty(pair.source);
        return;
      }
      for (const datum of chart.data) {
        expect(sources).toHaveProperty(datum.source);
        expect(numbersIn(datum.label, "en")[0]).toBeCloseTo(datum.value, 9);
      }
    },
  );

  it("result rows list proof that exists", () => {
    for (const result of RESULTS) {
      for (const id of result.proof) expect(result.sources).toHaveProperty(id);
    }
  });
});

describe("the live check compares the numbers the home page prints", () => {
  const project = PROJECTS["sql-under-compression"];

  it("lost and gained are the chart's, and zero for f16 against itself", () => {
    if (project.chart.kind !== "diverging") throw new Error("expected the lost and gained chart");
    const printed = SQL_PRINTED.precisions.map(({ precision, lost, gained }) => ({
      precision,
      lost,
      gained,
    }));
    expect(printed).toEqual([
      { precision: "f16", lost: 0, gained: 0 },
      ...project.chart.data.map((pair) => ({
        precision: pair.name,
        lost: pair.left,
        gained: pair.right,
      })),
    ]);
  });

  it("the question count is the one the claims state", () => {
    const full = parseClaim(project.summary.en).find(
      (segment) => segment.kind === "figure" && segment.source === "full",
    );
    expect(full && numbersIn(full.text, "en")).toEqual([SQL_PRINTED.questions]);
  });

  it("every count links to a result file of the project", () => {
    const files = Object.values(project.sources).map((source) => source.url);
    for (const row of SQL_PRINTED.precisions) expect(files).toContain(row.source.url);
  });
});
