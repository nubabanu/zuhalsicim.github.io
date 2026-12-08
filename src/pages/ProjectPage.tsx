// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ClaimText } from "../components/ClaimText.tsx";
import { Chart } from "../components/Chart.tsx";
import { Island } from "../components/Island.tsx";
import { Layout } from "../components/Layout.tsx";
import { ProjectVisual } from "../components/ProjectVisual.tsx";
import { RESULTS_API } from "../config.ts";
import { repoUrl } from "../data/github.ts";
import { PROJECT_BODY_DE } from "../data/projects-de.ts";
import { PROJECT_BODY_TR } from "../data/projects-tr.ts";
import { PROJECTS, doiUrl } from "../data/projects.ts";
import { PROJECT_SLUGS, type Lang, type ProjectSlug } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

interface ProjectUi {
  readonly breadcrumb: string;
  readonly home: string;
  readonly projects: string;
  readonly answer: string;
  readonly analysis: string;
  readonly results: string;
  readonly proof: string;
  readonly proofLede: string;
  readonly proofDoi: string;
  readonly reproduce: string;
  readonly liveDemo: string;
  readonly repo: string;
  readonly limits: string;
  readonly stack: string;
  readonly moreProjects: string;
  readonly previous: string;
  readonly next: string;
}

const UI: Readonly<Record<Lang, ProjectUi>> = {
  en: {
    breadcrumb: "Breadcrumb",
    home: "Home",
    projects: "Projects",
    answer: "Answer",
    analysis: "Case analysis",
    results: "Numerical results",
    proof: "Proof",
    proofLede:
      "Every file is pinned to the commit the numbers come from, so the links cannot drift.",
    proofDoi: " The DOI leads to the Zenodo archive of every release.",
    reproduce: "Reproduce it",
    liveDemo: "Live demo",
    repo: "The repository on GitHub",
    limits: "Limits",
    stack: "Built with",
    moreProjects: "More projects",
    previous: "Previous",
    next: "Next",
  },
  de: {
    breadcrumb: "Seitenpfad",
    home: "Startseite",
    projects: "Projekte",
    answer: "Antwort",
    analysis: "Fallanalyse",
    results: "Numerische Ergebnisse",
    proof: "Nachweis",
    proofLede:
      "Jede Datei ist auf den Commit festgeschrieben, aus dem die Zahlen stammen, sodass die Links nicht abdriften können.",
    proofDoi: " Der DOI führt zum Zenodo-Archiv aller Versionen.",
    reproduce: "Reproduzieren",
    liveDemo: "Live-Demo",
    repo: "Repository auf GitHub",
    limits: "Grenzen",
    stack: "Technologien",
    moreProjects: "Weitere Projekte",
    previous: "Vorheriges",
    next: "Nächstes",
  },
  tr: {
    breadcrumb: "Sayfa yolu",
    home: "Ana sayfa",
    projects: "Projeler",
    answer: "Yanıt",
    analysis: "Vaka analizi",
    results: "Sayısal sonuçlar",
    proof: "Kanıtlar",
    proofLede:
      "Her dosya, sayıların elde edildiği commit'e sabitlenmiştir; bu yüzden bağlantılar kaymaz.",
    proofDoi: " DOI, tüm sürümlerin Zenodo arşivine gider.",
    reproduce: "Yeniden üret",
    liveDemo: "Canlı demo",
    repo: "GitHub reposu",
    limits: "Sınırlar",
    stack: "Kullanılan araçlar",
    moreProjects: "Diğer projeler",
    previous: "Önceki",
    next: "Sonraki",
  },
};

function neighbours(slug: ProjectSlug): readonly [ProjectSlug, ProjectSlug] {
  const at = PROJECT_SLUGS.indexOf(slug);
  const count = PROJECT_SLUGS.length;
  // The list wraps around, so both neighbours always exist.
  const previous = PROJECT_SLUGS[(at - 1 + count) % count] ?? slug;
  const next = PROJECT_SLUGS[(at + 1) % count] ?? slug;
  return [previous, next];
}

export function ProjectPage({ slug, lang = "en" }: { slug: ProjectSlug; lang?: Lang }) {
  const ui = UI[lang];
  const project = PROJECTS[slug];
  const body =
    lang === "de" ? PROJECT_BODY_DE[slug] : lang === "tr" ? PROJECT_BODY_TR[slug] : undefined;
  const { sources } = project;
  const [previous, next] = neighbours(slug);
  const home = lang === "en" ? "/" : `/${lang}/`;
  const projectPrefix = lang === "en" ? "/projects" : `/${lang}/projects`;
  const question = body ? body.question : project.question;
  const answer = body ? body.answer : project.answer;
  const analysis = body ? body.analysis : project.analysis;
  const results = body ? body.results : project.results;
  const limits = body ? body.limits : project.limits;
  const reproduceNote = body ? body.reproduceNote : project.reproduce.note;

  return (
    <Layout
      lang={lang}
      languages={{
        en: `/projects/${slug}/`,
        de: `/de/projects/${slug}/`,
        tr: `/tr/projects/${slug}/`,
      }}
    >
      <nav className="crumbs" aria-label={ui.breadcrumb}>
        <a href={home}>{ui.home}</a> <span aria-hidden="true">/</span>{" "}
        <a href={`${home}#projects`}>{ui.projects}</a> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">{slug}</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">
            {project.area === "llm" ? STRINGS[lang].areaLlm : STRINGS[lang].areaScience} · {slug}
          </p>
          <h1>{project.hook[lang]}</h1>
          <p className="question">{question}</p>
          <div className="project-visual">
            <ProjectVisual slug={slug} badge={project.badge[lang]} eager />
          </div>
        </header>

        <section aria-labelledby="answer">
          <h2 id="answer">{ui.answer}</h2>
          <p className="answer">
            <ClaimText claim={answer} sources={sources} />
          </p>
        </section>

        <section aria-labelledby="analysis" className="reveal">
          <h2 id="analysis">{ui.analysis}</h2>
          <dl className="analysis">
            {analysis.map((item) => (
              <div key={item.label} className="analysis-row">
                <dt>{item.label}</dt>
                <dd>
                  <ClaimText claim={item.detail} sources={sources} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="results" className="reveal">
          <h2 id="results">{ui.results}</h2>
          <Chart spec={project.chart} lang={lang} sources={sources} />
          <ul className="plain results-list">
            {results.map((claim) => (
              <li key={claim}>
                <ClaimText claim={claim} sources={sources} />
              </li>
            ))}
          </ul>
          {slug === "sql-under-compression" && RESULTS_API.enabled && (
            <Island name="live" lang={lang} />
          )}
        </section>

        <section aria-labelledby="proof" className="reveal">
          <h2 id="proof">{ui.proof}</h2>
          <p className="section-lede">
            {ui.proofLede}
            {project.doi !== undefined && ui.proofDoi}
          </p>
          <ul className="sources">
            {Object.entries(sources).map(([id, source]) => (
              <li key={id}>
                <a href={source.url}>{source.label}</a>
              </li>
            ))}
            {project.doi !== undefined && (
              <li>
                <a href={doiUrl(project.doi)}>{`DOI ${project.doi}`}</a>
              </li>
            )}
          </ul>
        </section>

        <section aria-labelledby="reproduce" className="reveal">
          <h2 id="reproduce">{ui.reproduce}</h2>
          <pre className="commands">
            <code>{project.reproduce.commands.join("\n")}</code>
          </pre>
          <p>
            <ClaimText claim={reproduceNote} sources={sources} />
          </p>
          <p>
            {project.liveUrl && (
              <>
                <a href={project.liveUrl}>{project.liveLabel?.[lang] ?? ui.liveDemo}</a>
                {" · "}
              </>
            )}
            <a href={repoUrl(slug)}>{ui.repo}</a>
          </p>
        </section>

        <section aria-labelledby="limits" className="reveal">
          <h2 id="limits">{ui.limits}</h2>
          <ul className="plain">
            {limits.map((claim) => (
              <li key={claim}>
                <ClaimText claim={claim} sources={sources} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stack" className="reveal">
          <h2 id="stack">{ui.stack}</h2>
          <ul className="tags">
            {project.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </section>
      </article>

      <nav className="pager" aria-label={ui.moreProjects}>
        <a href={`${projectPrefix}/${previous}/`} rel="prev">
          <span className="pager-label">{ui.previous}</span> {previous}
        </a>
        <a href={`${projectPrefix}/${next}/`} rel="next">
          <span className="pager-label">{ui.next}</span> {next}
        </a>
      </nav>
    </Layout>
  );
}
