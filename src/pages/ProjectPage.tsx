// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ClaimText } from "../components/ClaimText.tsx";
import { Chart } from "../components/Chart.tsx";
import { Island } from "../components/Island.tsx";
import { Layout } from "../components/Layout.tsx";
import { ProjectVisual } from "../components/ProjectVisual.tsx";
import { RESULTS_API } from "../config.ts";
import { repoUrl } from "../data/github.ts";
import { PROJECT_BODY_TR } from "../data/projects-tr.ts";
import { PROJECTS, doiUrl } from "../data/projects.ts";
import { PROJECT_SLUGS, type ProjectSlug } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";
import type { ContentLang } from "../routes.ts";

function neighbours(slug: ProjectSlug): readonly [ProjectSlug, ProjectSlug] {
  const at = PROJECT_SLUGS.indexOf(slug);
  const count = PROJECT_SLUGS.length;
  // The list wraps around, so both neighbours always exist.
  const previous = PROJECT_SLUGS[(at - 1 + count) % count] ?? slug;
  const next = PROJECT_SLUGS[(at + 1) % count] ?? slug;
  return [previous, next];
}

export function ProjectPage({ slug, lang = "en" }: { slug: ProjectSlug; lang?: ContentLang }) {
  const isTr = lang === "tr";
  const project = PROJECTS[slug];
  const body = isTr ? PROJECT_BODY_TR[slug] : undefined;
  const { sources } = project;
  const [previous, next] = neighbours(slug);
  const home = isTr ? "/tr/" : "/";
  const projectPrefix = isTr ? "/tr/projects" : "/projects";
  const question = body ? body.question : project.question;
  const answer = body ? body.answer : project.answer;
  const analysis = body ? body.analysis : project.analysis;
  const results = body ? body.results : project.results;
  const limits = body ? body.limits : project.limits;
  const reproduceNote = body ? body.reproduceNote : project.reproduce.note;

  return (
    <Layout
      lang={lang}
      languages={{ en: `/projects/${slug}/`, de: "/de/#projects", tr: `/tr/projects/${slug}/` }}
    >
      <nav className="crumbs" aria-label={isTr ? "Sayfa yolu" : "Breadcrumb"}>
        <a href={home}>{isTr ? "Ana sayfa" : "Home"}</a> <span aria-hidden="true">/</span>{" "}
        <a href={`${home}#projects`}>{isTr ? "Projeler" : "Projects"}</a>{" "}
        <span aria-hidden="true">/</span> <span aria-current="page">{slug}</span>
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
          <h2 id="answer">{isTr ? "Yanıt" : "Answer"}</h2>
          <p className="answer">
            <ClaimText claim={answer} sources={sources} />
          </p>
        </section>

        <section aria-labelledby="analysis" className="reveal">
          <h2 id="analysis">{isTr ? "Vaka analizi" : "Case analysis"}</h2>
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
          <h2 id="results">{isTr ? "Sayısal sonuçlar" : "Numerical results"}</h2>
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
          <h2 id="proof">{isTr ? "Kanıtlar" : "Proof"}</h2>
          <p className="section-lede">
            {isTr
              ? "Her dosya, sayıların elde edildiği commit'e sabitlenmiştir; bu yüzden bağlantılar kaymaz."
              : "Every file is pinned to the commit the numbers come from, so the links cannot drift."}
            {project.doi !== undefined &&
              (isTr
                ? " DOI, tüm sürümlerin Zenodo arşivine gider."
                : " The DOI leads to the Zenodo archive of every release.")}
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
          <h2 id="reproduce">{isTr ? "Yeniden üret" : "Reproduce it"}</h2>
          <pre className="commands">
            <code>{project.reproduce.commands.join("\n")}</code>
          </pre>
          <p>
            <ClaimText claim={reproduceNote} sources={sources} />
          </p>
          <p>
            {project.liveUrl && (
              <>
                <a href={project.liveUrl}>
                  {project.liveLabel?.[lang] ?? (isTr ? "Canlı demo" : "Live demo")}
                </a>
                {" · "}
              </>
            )}
            <a href={repoUrl(slug)}>{isTr ? "GitHub reposu" : "The repository on GitHub"}</a>
          </p>
        </section>

        <section aria-labelledby="limits" className="reveal">
          <h2 id="limits">{isTr ? "Sınırlar" : "Limits"}</h2>
          <ul className="plain">
            {limits.map((claim) => (
              <li key={claim}>
                <ClaimText claim={claim} sources={sources} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stack" className="reveal">
          <h2 id="stack">{isTr ? "Kullanılan araçlar" : "Built with"}</h2>
          <ul className="tags">
            {project.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </section>
      </article>

      <nav className="pager" aria-label={isTr ? "Diğer projeler" : "More projects"}>
        <a href={`${projectPrefix}/${previous}/`} rel="prev">
          <span className="pager-label">{isTr ? "Önceki" : "Previous"}</span> {previous}
        </a>
        <a href={`${projectPrefix}/${next}/`} rel="next">
          <span className="pager-label">{isTr ? "Sonraki" : "Next"}</span> {next}
        </a>
      </nav>
    </Layout>
  );
}
