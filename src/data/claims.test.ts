import { describe, expect, it } from "vitest";
import { parseClaim } from "../lib/claim.ts";
import { numbersIn } from "../lib/numbers.ts";
import { SQL_PRINTED } from "./live.ts";
import { PROJECTS, projectList } from "./projects.ts";
import { RESULTS } from "./results.ts";
import type { Claim, Lang, Localized, Sources } from "./types.ts";

/** Names that contain digits without being measured values. Every other digit must sit in a figure. */
const IDENTIFIERS_WITH_DIGITS = [
  /\bq[458]_(?:k_m|0)\b/g,
  /\bf16\b/g,
  /\bfloat(?:32|64)\b/g,
  /\bint(?:4|8)\b/g,
  /\bLean[- ]4\b/g,
  /\b2D\b/g,
  /\bL4\b/g,
  /\be5-(?:small|base)\b/g,
  /Qwen2\.5-Coder-1\.5B-Instruct/g,
  /\bM\/[MD]\/(?:1|c)\b/g,
  /\brecall@5\b/g,
  /\bnDCG@10\b/g,
  /\bp50\b/g,
  /\bgt4py\b/g,
  /\bFP8\b/g,
  /\b[458]-[Bb]it\b/g,
  /\bL2\b/g,
  /\bSHA-256\b/g,
  /\b(?:K80|P100)\b/g,
  /\b[Ll]evel [123]\b/g,
  /\barXiv:\d{4}\.\d{5}\b/g,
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
  ...projectList.flatMap((project) =>
    [
      project.summary.en,
      project.summary.de,
      project.question,
      project.answer,
      ...project.measured,
      ...project.limits,
      project.reproduce.note,
    ].map((claim) => ({ where: project.slug, claim, sources: project.sources })),
  ),
  ...RESULTS.flatMap((result) =>
    [result.claim.en, result.claim.de].map((claim) => ({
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

describe("the German page states the same numbers as the English page", () => {
  const pairs: { where: string; text: Localized<Claim> }[] = [
    ...projectList.map((project) => ({ where: project.slug, text: project.summary })),
    ...RESULTS.map((result) => ({ where: result.id, text: result.claim })),
  ];

  it.each(pairs)("$where", ({ text }) => {
    expect(figureValues(text.de, "de")).toEqual(figureValues(text.en, "en"));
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
