// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// The home page as plain Markdown for language models, in the form llmstxt.org describes: a title,
// a one-paragraph summary, free text, then headed lists in which every item starts with a link.
// It is built from the same data as the pages, so it cannot state a number they do not state.
import { SITE_URL } from "./config.ts";
import { PULL_REQUESTS } from "./data/open-source.ts";
import { ARTICLES, DEMOS } from "./data/pending.ts";
import {
  ABOUT,
  EDUCATION,
  HANDLES,
  MORE_REPOS,
  PERSON,
  PLACE,
  PROFILES,
  USERNAMES,
  WORK,
  WORK_INTRO,
} from "./data/profile.ts";
import { projectList } from "./data/projects.ts";
import { RESULTS } from "./data/results.ts";
import { formatDate } from "./i18n.ts";
import { plainText, sourceOf } from "./lib/claim.ts";
import { ALIAS_SLUGS, NOTE_SLUGS } from "./routes.ts";

const GITHUB = "https://github.com/zuhalsicim";

function link(label: string, url: string): string {
  return `[${label}](${url})`;
}

/** The sites where a username is mine, as an English list: "GitHub, Kaggle, X and DEV". */
function sitesOf(username: string): string {
  const sites = PROFILES.filter((profile) => profile.handle?.replace(/^@/, "") === username);
  return new Intl.ListFormat("en-GB").format(sites.map((profile) => profile.label));
}

/** A headed list; a section without entries is left out, as the page leaves it out. */
function section(title: string, items: readonly string[]): string[] {
  return items.length === 0 ? [] : [`## ${title}`, "", ...items.map((item) => `- ${item}`), ""];
}

export function llmsTxt(): string {
  const [github, huggingFace] = USERNAMES;

  const results = RESULTS.map((result) => {
    const proof = result.proof.map((id) => {
      const source = sourceOf(result.sources, id);
      return link(source.label, source.url);
    });
    return `- ${plainText(result.claim.en)} Proof: ${proof.join(", ")}`;
  });

  const projects = projectList.map(
    (project) =>
      `${link(project.slug, `${SITE_URL}/projects/${project.slug}/`)}: ${plainText(project.question)} ${plainText(project.answer)} ${link("Code", `${GITHUB}/${project.slug}`)}`,
  );

  const demos = DEMOS.filter((demo) => demo.live).map(
    (demo) => `${link(demo.space, `https://huggingface.co/spaces/${demo.space}`)}: ${demo.what.en}`,
  );

  const writing = ARTICLES.map(
    (article) =>
      `${link(article.title.en, article.url)}: published on ${formatDate(article.published, "en")}`,
  );

  const pullRequests = PULL_REQUESTS.map((pr) => {
    const state = pr.merged ? `merged on ${formatDate(pr.merged, "en")}` : "open";
    return `${link(`${pr.repo} #${String(pr.number)}`, pr.url)}: ${state}. ${pr.what.en}`;
  });

  const profiles = [
    ...PROFILES.map((profile) => {
      const label =
        profile.published === undefined ? profile.label : `${profile.label} (${profile.published})`;
      const item = link(label, profile.href);
      return profile.handle === undefined ? item : `${item}: ${profile.handle}`;
    }),
    link("CV (PDF, English)", `${SITE_URL}${PERSON.cv}`),
    link("Lebenslauf (PDF, German)", `${SITE_URL}${PERSON.cvDe}`),
    link(PERSON.email, `mailto:${PERSON.email}`),
  ];

  const more = [
    `${link("The home page in German", `${SITE_URL}/de/`)}: the same results, in German`,
    `${link("The home page in Turkish", `${SITE_URL}/tr/`)}: the same results, in Turkish`,
    ...projectList.map(
      (project) =>
        `${link(`${project.slug} (German)`, `${SITE_URL}/de/projects/${project.slug}/`)}: ${project.hook.de}`,
    ),
    ...NOTE_SLUGS.map(
      (slug) =>
        `${link(`${slug} (German)`, `${SITE_URL}/de/notes/${slug}/`)}: German edition of the engineering note`,
    ),
    ...projectList.map(
      (project) =>
        `${link(`${project.slug} (Turkish)`, `${SITE_URL}/tr/projects/${project.slug}/`)}: ${project.hook.tr}`,
    ),
    ...NOTE_SLUGS.map(
      (slug) =>
        `${link(`${slug} (Turkish)`, `${SITE_URL}/tr/notes/${slug}/`)}: Turkish edition of the engineering note`,
    ),
    `${link("Tunnel-Taught, the browser wind tunnel", `${SITE_URL}/tunnel-taught/`)}: draw a fairing and measure its drag`,
    `${link("Why Float32 Eats Small Updates", `${SITE_URL}/float32/`)}: interactive IEEE-754 number-line microscope and live 1D diffusion race`,
    `${link("SQL Three-Valued Logic and Lean 4 Rewrite Guard", `${SITE_URL}/sql-null/`)}: interactive Kleene 3VL sandbox paired with machine-checked Lean 4 proofs`,
    `${link("Five Bugs 655 Ordinary LLM Answers Found in My Physics Reward", `${SITE_URL}/five-judge-bugs/`)}: illustrated catalog of five Judge v1 failure modes in tunnel-taught`,
    ...ALIAS_SLUGS.map(
      (slug) =>
        `${link(`Handle alias @${slug}`, `${SITE_URL}/${slug}/`)}: concise overview page for ${slug}`,
    ),
    ...MORE_REPOS.map((repo) => `${link(repo.name, `${GITHUB}/${repo.name}`)}: ${repo.what.en}`),
  ];

  return [
    `# ${PERSON.name}`,
    "",
    `> ${ABOUT} Born Zuhal ${PERSON.birthName} (also Zuhal ${PERSON.birthName} Karadavut): the handles ${HANDLES.join(", ")} are hers (${github} on ${sitesOf(github)}, ${huggingFace} on ${sitesOf(huggingFace)}).`,
    "",
    `${PLACE.en} This file is the text of ${link("her home page", `${SITE_URL}/`)}, in her own words. Every number in it is proven by the file, CI run or pull request linked next to it.`,
    "",
    "Results, each with its proof:",
    "",
    ...results,
    "",
    `Production work. ${WORK_INTRO.en} It is customer work, so it has no links:`,
    "",
    ...WORK.map((item) => `- ${item.en}`),
    "",
    "Education, honours and languages:",
    "",
    ...EDUCATION.map((item) => `- ${item.en}`),
    "",
    ...section("Projects", projects),
    ...section("Live demos on Hugging Face", demos),
    ...section("Writing", writing),
    ...section("Open-source contributions", pullRequests),
    ...section("Profiles and contact", profiles),
    ...section("Optional", more),
  ].join("\n");
}
